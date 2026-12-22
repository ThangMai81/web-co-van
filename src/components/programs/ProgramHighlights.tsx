import type { CSSProperties } from "react";
import Link from "next/link";
import type { ProgramCategory, ProgramStat } from "@/types/program";
import ProgramStats from "./ProgramStats";
import styles from "./ProgramHighlights.module.css";
import revealStyles from "./ProgramHighlightsReveal.module.css";
import ProgramHighlightsRevealWrapper from "./ProgramHighlightsRevealWrapper";
import { formatPhone, telHref } from "@/lib/phone";

// Chương trình sắp diễn ra: những câu khách nên hỏi khi gọi. Chỉ là câu hỏi, không tự trả lời thay trung tâm.
const questionsToAsk: Record<ProgramCategory, string[]> = {
  "trai-he": [
    "Lịch sinh hoạt mỗi ngày của con như thế nào, ai ở cùng các con?",
    "Con cần mang theo gì, và báo trước điều gì về sức khỏe, ăn uống?",
    "Chi phí đã gồm những gì, gia đình đưa đón con ở đâu?",
  ],
  "leo-nui": [
    "Cung đường này hợp với thể lực của mình không, cần tập trước bao lâu?",
    "Cần chuẩn bị giày, áo ấm và đồ dùng gì?",
    "Chi phí đã gồm những gì, đoàn tập trung ở đâu?",
  ],
  workshop: [
    "Buổi gần nhất vào ngày nào, kéo dài bao lâu?",
    "Mình cần chuẩn bị gì trước buổi học?",
    "Nếu lỡ một buổi thì có thể tham gia buổi khác không?",
  ],
  "off-chua-lanh": [
    "Buổi gặp kéo dài bao lâu, có bao nhiêu người tham gia?",
    "Mình có bắt buộc phải chia sẻ chuyện riêng không?",
    "Cần mang theo gì hoặc mặc thế nào cho thoải mái?",
  ],
};

// Chương trình đã diễn ra: không còn gì để "cân nhắc" hay "sắp xếp thời gian", mời khách đón lần tới.
const pastSteps = [
  "Xem ảnh và các điểm nổi bật để hình dung trải nghiệm.",
  "Nghĩ xem bạn mong muốn điều gì nhất ở một chương trình như thế này.",
  "Để lại thông tin để được báo khi có lịch mới.",
];

export default function ProgramHighlights({
  category,
  highlights,
  stats,
  contactPhone,
  notifyHref,
}: {
  category: ProgramCategory;
  highlights: string[];
  stats: ProgramStat[];
  contactPhone?: string;
  /** Có giá trị khi chương trình đã diễn ra: link tới form để nhận thông báo lần tới. */
  notifyHref?: string;
}) {
  const hasHighlights = highlights.length > 0;
  const hasStats = stats.length > 0;
  const validContactPhone =
    typeof contactPhone === "string" && contactPhone.trim().length > 0
      ? contactPhone.trim()
      : undefined;

  if (!hasHighlights && !hasStats) return null;

  const highlightsSection = hasHighlights ? (
    <ProgramHighlightsRevealWrapper
      as="section"
      id="program-highlights"
      aria-labelledby="program-highlights-heading"
      className="min-w-0 scroll-mt-40"
    >
      <h2
        id="program-highlights-heading"
        className={`mb-7 border-l-4 border-yellow pl-4 font-editorial text-3xl font-bold leading-tight text-white md:text-[2.6rem] ${revealStyles.headingReveal}`}
      >
        Điểm nổi bật
      </h2>
      <ol className={`grid gap-4 ${revealStyles.highlightsList}`}>
        {highlights.map((item, idx) => (
          <li
            key={idx}
            className="group relative flex items-start gap-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition-colors duration-300 hover:border-yellow/50 hover:bg-white/[0.09] md:p-6"
            style={{ "--item-delay": `${120 + idx * 140}ms` } as CSSProperties}
          >
            <span
              aria-hidden="true"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-yellow font-editorial text-lg font-bold italic text-blue shadow-lg shadow-yellow/20 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
            >
              0{idx + 1}
            </span>
            <p className="pt-1.5 text-lg font-semibold leading-relaxed text-white md:text-xl">
              {item}
            </p>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-yellow to-transparent transition-transform duration-700 group-hover:scale-x-100"
            />
          </li>
        ))}
      </ol>
    </ProgramHighlightsRevealWrapper>
  ) : null;

  const statsSection = hasStats ? (
    <section
      id="program-stats"
      aria-labelledby="program-stats-heading"
      className="min-w-0 scroll-mt-40"
    >
      <h2
        id="program-stats-heading"
        className="border-l-4 border-yellow pl-4 font-editorial text-2xl font-bold text-white"
      >
        Thông tin chương trình
      </h2>
      <div
        className={`${styles.statsOnNavy} ${
          hasHighlights ? "" : styles.statsWide
        }`}
      >
        <ProgramStats stats={stats} />
      </div>
    </section>
  ) : null;

  const mainColumn = hasHighlights ? highlightsSection : statsSection;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.9fr)] lg:gap-12">
      {mainColumn}

      <aside className="min-w-0 border-t border-white/25 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        {hasHighlights && statsSection}

        <section
          aria-labelledby="program-preparation-heading"
          className={
            hasHighlights && hasStats
              ? "mt-7 border-t border-white/20 pt-6"
              : ""
          }
        >
          <h3
            id="program-preparation-heading"
            className="border-l-4 border-yellow pl-4 font-editorial text-xl font-bold text-white"
          >
            {notifyHref ? "Muốn tham gia lần tới?" : "Nên hỏi gì trước khi đăng ký?"}
          </h3>
          <ol className="relative mt-5 grid gap-5 before:absolute before:bottom-3 before:left-[0.95rem] before:top-3 before:w-px before:bg-gradient-to-b before:from-yellow before:to-yellow/10">
            {(notifyHref ? pastSteps : questionsToAsk[category] ?? questionsToAsk.workshop).map((step, index) => (
              <li key={step} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-4">
                <span
                  aria-hidden="true"
                  className="relative z-10 grid h-8 w-8 place-items-center rounded-full border border-yellow/70 bg-blue text-xs font-bold text-yellow"
                >
                  0{index + 1}
                </span>
                <p className="text-base leading-relaxed text-white/90">{step}</p>
              </li>
            ))}
          </ol>

          {notifyHref && (
            <Link
              href={notifyHref}
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-yellow px-6 py-3 text-sm font-bold text-blue transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Nhận thông báo lịch mới
            </Link>
          )}

          {validContactPhone && (
            <p className="-mb-3 mt-6 border-t border-white/20 pt-2 text-base leading-relaxed text-white/90">
              <a
                href={telHref(validContactPhone)}
                className="inline-block py-3 underline decoration-yellow underline-offset-4 hover:text-yellow focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {notifyHref ? "Còn câu hỏi? Gọi" : "Gọi hỏi"} Sunshine Center: <span className="whitespace-nowrap font-bold">{formatPhone(validContactPhone)}</span>
              </a>
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
