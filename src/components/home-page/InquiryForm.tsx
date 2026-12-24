"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { Check, Send } from "@/lib/icons";
import { Clock, HeartHandshake, Phone, ShieldCheck, type LucideIcon } from "lucide-react";
import { accountFetch, usesAccountProxy } from "@/lib/accountFetch";
import { friendlyError } from "@/lib/friendlyError";
import { SlowServerHint } from "@/components/ui/SlowServerHint";
import { warmUpApi } from "@/lib/warmUpApi";
import { NAME_PATTERN, NAME_TITLE, PHONE_PATTERN, PHONE_TITLE } from "@/lib/formPatterns";
import { viValidationProps } from "@/lib/viValidation";
import { telHref } from "@/lib/phone";

// Ngày sớm nhất được chọn (yyyy-mm-dd) theo giờ máy người dùng.
// Chỉ tính trên trình duyệt: máy chủ Render chạy giờ UTC nên từ 0h–7h sáng giờ Việt Nam sẽ lệch một ngày,
// và React không sửa lại thuộc tính min khi hydrate.
function earliestBookingDate(noticeHours: number | null | undefined) {
  const earliest = new Date(Date.now() + (noticeHours ?? 0) * 60 * 60 * 1000);
  earliest.setMinutes(earliest.getMinutes() - earliest.getTimezoneOffset());
  return earliest.toISOString().slice(0, 10);
}
/** Giới hạn trên của ngày đặt lịch: 6 tháng tới (tránh chọn nhầm năm, vd. 2062). */
function latestBookingDate() {
  const latest = new Date();
  latest.setMonth(latest.getMonth() + 6);
  latest.setMinutes(latest.getMinutes() - latest.getTimezoneOffset());
  return latest.toISOString().slice(0, 10);
}
const noSubscribe = () => () => {};

/** Khối khác trên trang (vd. "Nhận thông báo chuyến tiếp theo") phát sự kiện này để chọn sẵn mối quan tâm. */
export const PRESET_CONCERN_EVENT = "inquiry:preset-concern";

const REASSURANCES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ShieldCheck,
    title: "An toàn & riêng tư",
    body: "Những gì bạn chia sẻ chỉ dùng để đội ngũ hiểu và liên hệ lại với bạn.",
  },
  {
    icon: Clock,
    title: "Liên hệ lại sớm",
    body: "Sunshine Center sẽ gọi hoặc nhắn cho bạn để trao đổi kỹ hơn.",
  },
  {
    icon: HeartHandshake,
    title: "Không ràng buộc",
    body: "Cuộc trò chuyện đầu tiên chỉ để hiểu nhau — bạn hoàn toàn tự quyết bước tiếp theo.",
  },
];

const CONCERNS = [
  { value: "tim_lai_chinh_minh", label: "Tìm lại chính mình" },
  { value: "chua_lanh_ton_thuong", label: "Chữa lành tổn thương" },
  { value: "vuot_qua_bat_luc", label: "Vượt qua cảm giác bất lực" },
  { value: "dinh_huong_muc_tieu", label: "Định hướng mục tiêu" },
  { value: "lam_cha_me_tot_hon", label: "Làm cha mẹ tốt hơn" },
  { value: "su_nghiep_be_tac", label: "Sự nghiệp bế tắc" },
  { value: "chuyen_di_trai_nghiem", label: "Tham gia chuyến đi, trải nghiệm" },
  { value: "khac", label: "Điều khác" },
];

type Status = "idle" | "loading" | "success" | "error";

// "2026-12-20" → "Chủ nhật, 20/12/2026" cho email trung tâm dễ đọc (ngày lịch, không lệch múi giờ).
function formatPreferredDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const [, y, m, d] = match;
  const weekday = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"][
    new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))).getUTCDay()
  ];
  return `${weekday}, ${d}/${m}/${y}`;
}

export function InquiryForm({ coachName, availability, bookingNoticeHours }: { coachName?: string; availability?: string[]; bookingNoticeHours?: number | null } = {}) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [concern, setConcern] = useState("");
  const [concernDetail, setConcernDetail] = useState("");
  const [preferredSlot, setPreferredSlot] = useState("");
  // Khách đến từ trang chương trình/khóa học (?hoi-ve=chương trình X), để đội ngũ biết khách hỏi về gì.
  const [programOfInterest, setProgramOfInterest] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  // Giờ gửi thành công gần nhất: giữ dòng xác nhận dưới nút gửi (thông báo nổi tự ẩn sau 5 giây, form đã xóa trắng).
  const [sentAt, setSentAt] = useState<string | null>(null);
  // Gửi xong form xóa trắng → nút gửi mờ đi và mất focus (về <body>, Tab tiếp theo nhảy lên đầu trang).
  // Đưa focus tới dòng xác nhận ngay dưới nút để người dùng bàn phím/trình đọc màn hình ở lại đúng chỗ.
  const sentRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (sentAt) sentRef.current?.focus();
  }, [sentAt]);

  useEffect(() => {
    const onPreset = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      if (CONCERNS.some((c) => c.value === value)) setConcern(value);
    };
    window.addEventListener(PRESET_CONCERN_EVENT, onPreset);
    // Link từ trang khác có thể chọn sẵn mối quan tâm: /?quan-tam=chuyen_di_trai_nghiem#lien-he
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("quan-tam");
    if (fromUrl) onPreset(new CustomEvent(PRESET_CONCERN_EVENT, { detail: fromUrl }));
    const program = params.get("hoi-ve")?.trim().slice(0, 150);
    // URL chỉ đọc được sau khi trang đã hiển thị (tránh lệch HTML giữa server và trình duyệt).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (program) setProgramOfInterest(program);
    return () => window.removeEventListener(PRESET_CONCERN_EVENT, onPreset);
  }, []);

  const needsDetail = concern === "khac";
  const needsPreferredSlot = Boolean(coachName && availability?.length);
  // Lịch coach có khi chỉ là lời nhắn ("Lịch đang được cập nhật", "Vui lòng gửi khung giờ mong muốn")
  // chứ không phải khung giờ thật. Không có mục nào chứa số (giờ/ngày) → cho khách tự ghi khung giờ.
  const hasRealSlots = Boolean(availability?.some((slot) => /\d/.test(slot)));
  const minDate = useSyncExternalStore(
    noSubscribe,
    () => earliestBookingDate(bookingNoticeHours),
    () => undefined,
  );
  const maxDate = useSyncExternalStore(noSubscribe, latestBookingDate, () => undefined);
  const canSubmit =
    concern && (!needsDetail || concernDetail.trim().length > 0) && (!needsPreferredSlot || (preferredSlot && preferredDate));
  // Nút gửi bị mờ khi còn thiếu lựa chọn: nói rõ thiếu gì, thay vì để khách đoán.
  const missingHint = !concern
    ? "Chọn một điều bạn đang quan tâm ở trên để gửi."
    : needsDetail && !concernDetail.trim()
      ? "Ghi ngắn điều bạn muốn chia sẻ ở ô bên trên để gửi."
      : needsPreferredSlot && !(preferredSlot && preferredDate)
        ? "Chọn ngày và khung giờ mong muốn để gửi."
        : "";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;
    // Nút gửi dùng aria-disabled (không dùng disabled) để người dùng bàn phím/trình đọc màn hình vẫn tới được
    // nút và nghe gợi ý còn thiếu gì. Bấm khi còn thiếu: đưa con trỏ tới đúng chỗ cần chọn, không gửi.
    if (!canSubmit) {
      const form = e.currentTarget;
      if (!concern) {
        form.querySelector<HTMLButtonElement>('[aria-labelledby="inquiry-concern-label"] button')?.focus();
      } else if (needsDetail && !concernDetail.trim()) {
        form.querySelector<HTMLTextAreaElement>("textarea")?.focus();
      }
      return;
    }
    setStatus("loading");
    setSentAt(null);
    const form = e.currentTarget;
    const data = new FormData(form);

    try {
      const request: RequestInit = {
        method: "POST",
        // Gửi kèm cookie đăng nhập (nếu có) để yêu cầu được gắn với tài khoản, hiện lại ở trang Hành trình 2026.
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          phone: data.get("phone"),
          age: Number(data.get("age")),
          email: data.get("email"),
          concern,
          concernDetail: [
            programOfInterest ? `Hỏi về: ${programOfInterest}` : "",
            needsDetail ? concernDetail : "",
            preferredDate ? `Ngày mong muốn: ${formatPreferredDate(preferredDate)}` : "",
            preferredSlot ? `Khung giờ mong muốn: ${preferredSlot}` : "",
          ].filter(Boolean).join("\n"),
          coachName: coachName ?? "",
        }),
      };
      let res = await accountFetch("/api/inquiries", request);
      // Đi qua web thì mọi khách chung một hạn mức gửi; hết hạn mức thì gửi thẳng, không để mất yêu cầu.
      if (res.status === 429 && usesAccountProxy()) {
        res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inquiries`, request);
      }

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        throw new Error(json?.message ?? "Có lỗi xảy ra, vui lòng thử lại");
      }

      setStatus("success");
      setSentAt(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
      form.reset();
      setConcern("");
      setConcernDetail("");
      setPreferredSlot("");
      setPreferredDate("");
      setProgramOfInterest("");
    } catch (err) {
      setErrorMsg(friendlyError(err, "Có lỗi xảy ra"));
      setStatus("error");
    }
  }

  return (
    <section id={coachName ? "booking" : "lien-he"} className={`bg-blue/5 py-28 ${coachName ? "scroll-mt-24" : ""}`}>
      <StatusBanner
        show={status === "success" || status === "error"}
        variant={status === "success" ? "success" : "error"}
        message={
          status === "success"
            ? coachName
              ? `Đã gửi yêu cầu phiên với ${coachName}. Chúng tôi sẽ liên hệ xác nhận lịch với bạn.`
              : "Đã gửi thành công! Chúng tôi sẽ liên hệ với bạn sớm."
            : errorMsg
        }
        onClose={() => setStatus("idle")}
      />

      <div className="mx-auto max-w-[var(--page-w)] px-6">
        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        {/* Điện thoại: form đứng ngay sau tiêu đề và nút gọi (các ô cam kết xuống dưới form) để khách bấm
            "Nhận thông báo", "Hỏi lịch"… thấy form ngay. Từ lg: cột trái như cũ. */}
        <div className="contents lg:sticky lg:top-28 lg:block">
          <div className="order-1">
          <div className="mb-4 flex items-center gap-3 font-mono text-sm font-bold uppercase tracking-widest text-[#8a6300]">
            <span className="block h-px w-6 bg-yellow" />
            Bắt đầu hành trình của bạn

          </div>
          <h2 className="font-display text-3xl font-bold text-blue sm:text-4xl">
            {coachName ? `Đặt phiên coaching với ${coachName}` : "Hãy để chúng tôi hiểu bạn hơn"}
          </h2>
          <p className="mt-4 font-medium text-blue/70">
            {coachName
              ? "Chia sẻ điều bạn đang cần. Sunshine Center sẽ liên hệ để trao đổi và xác nhận thời gian phù hợp cho phiên riêng với người đồng hành bạn đã chọn."
              : "Chỉ vài dòng ngắn — chúng tôi sẽ liên hệ để cùng bạn tìm hướng phù hợp nhất."}
          </p>
          </div>
          <ul className="order-4 grid gap-4 lg:mt-8">
            {REASSURANCES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-4 rounded-2xl border border-blue/10 bg-white p-4 shadow-sm shadow-blue/5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue text-yellow">
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <div className="font-bold text-blue">{title}</div>
                  <p className="mt-0.5 text-sm leading-relaxed text-blue/70">{body}</p>
                </div>
              </li>
            ))}
          </ul>
          <a
            href={telHref("0935626186")}
            className="order-2 inline-flex items-center gap-3 justify-self-start rounded-full border-2 border-blue/15 lg:mt-6 bg-white px-5 py-3 font-bold text-blue transition-colors hover:border-yellow"
          >
            <Phone size={16} aria-hidden="true" className="text-yellow" />
            <span>
              Hoặc gọi ngay: <span className="whitespace-nowrap">0935 626 186</span>
            </span>
          </a>
        </div>

        <form
          {...viValidationProps}
          onSubmit={handleSubmit} onFocus={warmUpApi}
          className="order-3 w-full [&_input]:scroll-mt-32 [&_textarea]:scroll-mt-32 rounded-3xl border-2 border-blue/15 bg-white p-6 shadow-xl shadow-blue/10 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              label="Họ và tên"
              name="name"
              type="text"
              placeholder="Nguyễn Văn A"
              autoComplete="name"
              maxLength={120}
              pattern={NAME_PATTERN}
              title={NAME_TITLE}
              required
            />
            <Field
              label="Số điện thoại"
              name="phone"
              type="tel"
              placeholder="09xx xxx xxx"
              autoComplete="tel"
              maxLength={30}
              pattern={PHONE_PATTERN}
              title={PHONE_TITLE}
              required
            />
            <Field
              label="Số tuổi"
              name="age"
              type="number"
              placeholder="30"
              inputMode="numeric"
              autoComplete="off"
              min={1}
              max={120}
              required
            />
            <Field
              label="Email nhận thông báo"
              name="email"
              type="email"
              placeholder="ban@email.com"
              autoComplete="email"
              maxLength={254}
              required
            />
          </div>

          <div className="my-8 border-t border-blue/10" />

          {needsPreferredSlot && (
            <div className="mb-8 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-wider text-blue">Ngày bạn muốn đặt</span>
                <input
                  required
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={preferredDate}
                  onChange={(event) => setPreferredDate(event.target.value)}
                  className="w-full rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden transition-colors focus:border-blue"
                />
                {bookingNoticeHours != null && bookingNoticeHours > 0 ? (
                  <span className="mt-2 block text-xs leading-5 text-blue/70">Đặt trước tối thiểu {bookingNoticeHours} giờ.</span>
                ) : null}
              </label>
              <label className="block">
                <span className="mb-3 block font-mono text-xs font-bold uppercase tracking-wider text-blue">Khung giờ bạn muốn đăng ký</span>
                {hasRealSlots ? (
                  <select
                    required
                    value={preferredSlot}
                    onChange={(event) => setPreferredSlot(event.target.value)}
                    className="w-full rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden transition-colors focus:border-blue"
                  >
                    <option value="">Chọn một khung giờ phù hợp</option>
                    {availability?.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                  </select>
                ) : (
                  <input
                    required
                    type="text"
                    maxLength={120}
                    value={preferredSlot}
                    onChange={(event) => setPreferredSlot(event.target.value)}
                    placeholder="VD: tối thứ 3, sau 19h"
                    className="w-full rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden transition-colors focus:border-blue"
                  />
                )}
                <span className="mt-2 block text-xs leading-5 text-blue/70">Thời gian chỉ được xác nhận sau khi coach phản hồi.</span>
              </label>
            </div>
          )}

          {programOfInterest ? (
            <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-yellow/15 px-4 py-3 text-sm text-blue">
              <span>
                Bạn đang hỏi về <strong className="font-bold">{programOfInterest}</strong>
              </span>
              <button
                type="button"
                onClick={() => setProgramOfInterest("")}
                className="min-h-11 text-xs font-bold text-blue/70 underline underline-offset-2 hover:text-blue"
              >
                Bỏ chọn
              </button>
            </p>
          ) : null}

          <div>
            <span id="inquiry-concern-label" className="mb-3 block font-mono text-xs font-bold uppercase tracking-wider text-blue">
              Điều bạn đang quan tâm hoặc vướng bận nhất lúc này
            </span>
            <div role="group" aria-labelledby="inquiry-concern-label" className="grid grid-cols-2 gap-2 sm:gap-3">
              {CONCERNS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setConcern(c.value)}
                  aria-pressed={concern === c.value}
                  className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-[13px] font-bold leading-snug transition active:scale-[0.98] sm:px-4 sm:py-3 sm:text-sm ${
                    concern === c.value
                      ? "border-yellow bg-yellow/15 text-blue"
                      : "border-blue/15 text-blue/70 hover:border-yellow/50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                      concern === c.value ? "border-blue bg-blue" : "border-blue/25"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-yellow transition-transform duration-200 ${
                        concern === c.value ? "scale-100" : "scale-0"
                      }`}
                    />
                  </span>
                  {c.label}
                </button>
              ))}
            </div>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                needsDetail ? "mt-4 max-h-40" : "max-h-0"
              }`}
            >
              <textarea
                aria-label="Chia sẻ cụ thể hơn điều bạn đang quan tâm"
                aria-hidden={!needsDetail}
                tabIndex={needsDetail ? 0 : -1}
                value={concernDetail}
                maxLength={1500}
                onChange={(e) => setConcernDetail(e.target.value)}
                placeholder="Bạn có thể chia sẻ cụ thể hơn ở đây…"
                rows={3}
                className="w-full rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden focus:border-blue"
              />
            </div>
          </div>

          <button
            type="submit"
            aria-disabled={status === "loading" || !canSubmit || undefined}
            aria-describedby={missingHint && !sentAt ? "inquiry-missing-hint" : undefined}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-yellow py-3.5 font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:brightness-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:brightness-100"
          >
            {status === "loading" ? (
              <>
                <svg
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Đang gửi...
              </>
            ) : (
              <>
                <Send size={14} />
                {coachName ? "Gửi yêu cầu đặt phiên" : "Gửi lời quan tâm"}
              </>
            )}
          </button>
          {missingHint && status !== "loading" && !sentAt && (
            <p id="inquiry-missing-hint" className="mt-3 text-center text-sm font-medium text-blue/70">
              {missingHint}
            </p>
          )}
          {status === "loading" && <SlowServerHint className="mt-3 text-center" />}
          {sentAt && status !== "loading" && (
            <p ref={sentRef} tabIndex={-1} className="mt-3 rounded-sm text-center text-sm font-medium text-blue/80">
              <Check size={14} className="mr-1 inline-block align-[-2px] text-[#2f7d4f]" aria-hidden="true" />
              Đã gửi lúc {sentAt}. Sunshine Center sẽ liên hệ lại với bạn sớm.
            </p>
          )}
        </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type,
  placeholder,
  required,
  autoComplete,
  inputMode,
  maxLength,
  min,
  max,
  pattern,
  title,
}: {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email" | "text";
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  /** Gợi ý trình duyệt hiện khi giá trị không khớp pattern. */
  title?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-mono text-[12px] font-bold uppercase tracking-wider text-blue">
        {label}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        min={min}
        max={max}
        pattern={pattern}
        title={title}
        className="rounded-xl border-2 border-blue/15 bg-blue/5 px-4 py-3 text-sm font-medium text-blue outline-none focus-visible:outline-hidden transition-colors focus:border-blue"
      />
    </label>
  );
}
