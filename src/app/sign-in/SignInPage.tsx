"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "next/image";
import AuthScene from "@/components/auth/AuthScene";
import Link from "next/link";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { COOKIE_BLOCKED_MESSAGE, confirmLogin } from "@/lib/auth";
import { StatusBanner } from "@/components/ui/StatusBanner";
import styles from "./SignIn.module.css";
import { friendlyError } from "@/lib/friendlyError";
import { authHrefKeepingNext, safeNextPath } from "@/lib/signInHref";
import { SlowServerHint } from "@/components/ui/SlowServerHint";
import { warmUpApi } from "@/lib/warmUpApi";
import { viValidationProps } from "@/lib/viValidation";

// Trang cần quay lại sau khi đăng nhập (?next=/courses/...), chỉ nhận đường dẫn nội bộ.
function returnPath() {
  return safeNextPath(new URLSearchParams(window.location.search).get("next"));
}

const noSubscribe = () => () => {};
const readSearch = () => window.location.search;
const noSearch = () => "";

type Mode = "login" | "register";

const delay = (ms: number) =>
  ({ ["--delay"]: `${ms}ms` }) as unknown as CSSProperties;

export function SignIn() {
  const [mode, setMode] = useState<Mode>("login");
  // Nút Google có chiều rộng cố định: đo khung chứa để nút không tràn khỏi thẻ trên điện thoại nhỏ.
  const googleSlotRef = useRef<HTMLDivElement>(null);
  const [googleWidth, setGoogleWidth] = useState(310);
  useEffect(() => {
    const slot = googleSlotRef.current;
    if (!slot || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.max(200, Math.min(310, Math.floor(entry.contentRect.width)));
      setGoogleWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, []);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Có lỗi dưới ô nào thì đưa con trỏ tới ô lỗi đầu tiên: lỗi được đọc qua aria-describedby, và người dùng
  // bàn phím không bị bỏ lại ở nút gửi (nút bị disabled lúc đang gửi làm focus rơi về body).
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (Object.keys(fieldErrors).length === 0) return;
    formRef.current?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  }, [fieldErrors]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  // Server render không có ?next= → link gốc; trình duyệt gắn thêm ?next= sau khi hydrate.
  const forgotHref = authHrefKeepingNext("/forgot-password", useSyncExternalStore(noSubscribe, readSearch, noSearch));

  async function handleGoogleSuccess(response: CredentialResponse) {
    setFormError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/google`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ credential: response.credential }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Chưa đăng nhập được bằng Google, vui lòng thử lại.");

      await confirmLogin(data.user);
      setSuccess(true);
      setTimeout(() => router.push(returnPath()), 1200);
    } catch (err) {
      setFormError(
        err instanceof Error && err.message === COOKIE_BLOCKED_MESSAGE
          ? COOKIE_BLOCKED_MESSAGE
          : "Không thể đăng nhập bằng Google. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setFormError(null);
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (mode === "register") {
      const name = formData.get("name") as string;
      const confirmPassword = formData.get("confirmPassword") as string;

      // Cùng quy định với back-end (auth.controller: ít nhất 6 ký tự) — báo ngay dưới ô mật khẩu.
      if (password.length < 6) {
        setFieldErrors({ password: "Cần ít nhất 6 ký tự" });
        return;
      }
      if (password !== confirmPassword) {
        setFieldErrors({ confirmPassword: "Mật khẩu không khớp" });
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ name, email, password }),
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Chưa đăng ký được, vui lòng thử lại.");

        await confirmLogin(data.user);
        setSuccess(true);
        setTimeout(() => router.push(returnPath()), 1200);
      } catch (err) {
        const message = friendlyError(err, "Chưa đăng ký được, vui lòng thử lại.");
        // Lỗi về mật khẩu hiện dưới ô mật khẩu; còn lại (email trùng, mất mạng…) dưới ô email.
        if (message === COOKIE_BLOCKED_MESSAGE) setFormError(message);
        else setFieldErrors(/mật khẩu/i.test(message) ? { password: message } : { email: message });
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ email, password }),
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Chưa đăng nhập được, vui lòng thử lại.");

        await confirmLogin(data.user);
        setSuccess(true);
        setTimeout(() => router.push(returnPath()), 1200);
      } catch (err) {
        const message = friendlyError(err, "Chưa đăng nhập được, vui lòng thử lại.");
        if (message === COOKIE_BLOCKED_MESSAGE) setFormError(message);
        else setFieldErrors({ password: message });
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <>
      <StatusBanner
        show={success}
        variant="success"
        message={
          mode === "login"
            ? "Đăng nhập thành công!"
            : "Tạo tài khoản thành công!"
        }
        onClose={() => setSuccess(false)}
      />
      <main className="grid h-svh overflow-hidden md:grid-cols-2">
        {/* Cột trái - ảnh, chỉ hiện từ md trở lên */}
        <div className="relative hidden h-full overflow-hidden md:block">
          <AuthScene />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blue/95 via-blue/30 to-transparent" />
          <div aria-hidden="true" className={`${styles.glowOrb} right-[12%] top-[14%] h-56 w-56`} />
          <div aria-hidden="true" className={`${styles.glowOrb} left-[8%] top-[42%] h-32 w-32`} />
          <div className="absolute inset-x-0 bottom-0 p-10 lg:p-14">
            <div className="mb-4 flex items-center gap-3 font-mono text-sm uppercase tracking-widest text-yellow">
              <span className={styles.rule} style={delay(300)} />
              <span className={styles.fadeUp} style={delay(450)}>Sunshine Center</span>
            </div>
            <p className="max-w-md text-balance font-display text-3xl font-bold leading-tight text-white lg:text-4xl">
              <span className={styles.line}>
                <span style={delay(650)}>Đồng hành cùng hàng trăm học viên</span>
              </span>{" "}
              <span className={styles.line}>
                <span style={delay(820)}>chinh phục những cột mốc mới.</span>
              </span>
            </p>
            <p className={`${styles.fadeUp} mt-4 max-w-sm text-sm text-white/90`} style={delay(1150)}>
              Mỗi hành trình đều bắt đầu từ một bước đi đầu tiên.
            </p>
            <div className="mt-8 border-t border-white/15 pt-6">
              <span className={styles.taglineRule} style={delay(1400)} />
              <p className={`${styles.fadeUp} mt-3 font-display text-lg font-bold text-yellow`} style={delay(1550)}>
                Khai Tâm Mở Lối
              </p>
              <p className={`${styles.fadeUp} mt-1 text-sm text-white/75`} style={delay(1700)}>
                Tìm lại chính mình, chạm đỉnh vinh quang
              </p>
            </div>
          </div>
        </div>

        {/* Cột phải - form, luôn gọn trong 1 màn hình, overflow-y-auto chỉ là lưới an toàn cho màn hình rất thấp.
            items-center-safe (không phải items-center): form cao hơn màn (điện thoại xoay ngang) thì bám mép trên để
            cuộn được, thay vì tràn lên trên và mất phần đầu (logo, nút Đăng nhập/Đăng ký). */}
        <div className="relative isolate flex h-full items-center-safe justify-center overflow-y-auto bg-cream px-6 py-4">
          {/* Lớp cắt viền: hai vòng sáng trang trí không làm khung form rộng ra / cuộn ngang trên điện thoại */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-yellow/20 blur-3xl" />
            <span className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-blue/10 blur-3xl" />
          </span>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(20_40_80/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
          <div className="relative w-full max-w-sm">
            <Link
              href="/"
              className={`${styles.fadeUp} mb-3 flex items-center justify-center gap-2.5`}
              style={delay(150)}
            >
              <Image
                src="/images/Sunshine_brand_without_slogan.png"
                alt="Sunshine Center"
                width={34}
                height={33}
              />
              <div className="text-left leading-tight">
                <div className="font-display text-base font-bold text-blue">
                  SUNSHINE CENTER
                </div>
                <div lang="en" className="font-mono text-[9px] uppercase tracking-widest text-yellow text-center">
                  Values Create Brand
                </div>
              </div>
            </Link>

            <div className={`${styles.card} rounded-2xl border border-blue/10 bg-white/95 p-6 shadow-2xl shadow-blue/10 backdrop-blur`}>
              <div role="group" aria-label="Chọn đăng nhập hoặc đăng ký" className={`${styles.tabs} mb-4 flex rounded-full bg-blue/10 p-1`}>
                <span aria-hidden="true" className={styles.tabPill} data-mode={mode} />
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setFormError(null);
                  }}
                  aria-pressed={mode === "login"}
                  className={`flex-1 rounded-full py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    mode === "login"
                      ? "text-blue"
                      : "text-blue/70 hover:text-blue"
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setFormError(null);
                  }}
                  aria-pressed={mode === "register"}
                  className={`flex-1 rounded-full py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    mode === "register"
                      ? "text-blue"
                      : "text-blue/70 hover:text-blue"
                  }`}
                >
                  Đăng ký
                </button>
              </div>

              <h1 id="noi-dung" key={mode} className={`${styles.heading} mb-3 font-display text-xl font-bold text-blue`}>
                {mode === "login" ? "Chào mừng trở lại" : "Tạo tài khoản mới"}
              </h1>

              <div ref={googleSlotRef} className="mb-3 flex justify-center">
                <GoogleLogin
                  key={googleWidth}
                  onSuccess={handleGoogleSuccess}
                  onError={() => setFormError("Chưa đăng nhập được bằng Google. Bạn thử lại hoặc dùng email và mật khẩu bên dưới.")}
                  text={mode === "login" ? "signin_with" : "signup_with"}
                  width={String(googleWidth)}
                />
              </div>

              {/* Vùng trạng thái luôn có sẵn (chỉ đổi nội dung) để trình đọc màn hình báo "Đang xử lý…" khi bấm gửi. */}
              <p role="status" className={loading ? "mb-1 text-center text-xs text-blue/70" : "sr-only"}>
                {loading ? "Đang xử lý…" : ""}
              </p>
              {loading && <SlowServerHint className="mb-3 text-center" />}

              {formError && (
                <p role="alert" className="mb-3 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs text-red-700">
                  {formError}
                </p>
              )}

              <div className="mb-3 flex items-center gap-3">
                <div className="h-px flex-1 bg-blue/15" />
                <span className="font-mono text-[12px] uppercase tracking-wider text-blue/70">
                  Hoặc dùng email
                </span>
                <div className="h-px flex-1 bg-blue/15" />
              </div>

              <form
                ref={formRef}
                {...viValidationProps}
                onSubmit={handleFormSubmit} onFocus={warmUpApi}
                className="flex flex-col gap-2.5"
              >
                {mode === "register" && (
                  <Field
                    name="name"
                    label="Họ và tên"
                    type="text"
                    autoComplete="name"
                    placeholder="Nguyễn Văn A"
                    className={styles.fieldEnter}
                  />
                )}

                <Field
                  name="email"
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="ban@email.com"
                  error={fieldErrors.email}
                />

                {/* Ghép 2 ô mật khẩu thành 1 hàng khi đăng ký — tiết kiệm 1 dòng chiều cao */}
                {mode === "register" ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Field
                      name="password"
                      label="Mật khẩu"
                      type="password"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      error={fieldErrors.password}
                    />
                    <Field
                      name="confirmPassword"
                      label="Nhập lại"
                      type="password"
                      autoComplete="new-password"
                      placeholder="••••••••"
                      error={fieldErrors.confirmPassword}
                      className={styles.fieldEnter}
                    />
                  </div>
                ) : (
                  <Field
                    name="password"
                    label="Mật khẩu"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    error={fieldErrors.password}
                  />
                )}

                {mode === "login" && (
                  <div className="text-right">
                    <Link
                      href={forgotHref}
                      className="-my-2 inline-block py-2 font-mono text-xs text-blue/70 hover:text-yellow"
                    >
                      Quên mật khẩu?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  // aria-disabled (không dùng disabled) trong lúc gửi: nút giữ được focus bàn phím, nhất là khi gửi lỗi.
                  aria-disabled={loading || undefined}
                  className={`${styles.submit} mt-1 rounded-full bg-yellow py-3 font-bold shadow-md shadow-yellow/30 font-mono text-xs uppercase tracking-wider text-blue transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-yellow/30 aria-disabled:cursor-wait aria-disabled:opacity-60`}
                >
                  {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
                </button>
              </form>

              <p className="mt-4 text-center text-xs text-blue/70">
                {mode === "login" ? (
                  <>
                    Chưa có tài khoản?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("register")}
                      className="-my-2 py-2 font-semibold text-[#8a6300] underline decoration-yellow decoration-2 underline-offset-4 hover:text-blue"
                    >
                      Đăng ký ngay
                    </button>
                  </>
                ) : (
                  <>
                    Đã có tài khoản?{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="-my-2 py-2 font-semibold text-[#8a6300] underline decoration-yellow decoration-2 underline-offset-4 hover:text-blue"
                    >
                      Đăng nhập
                    </button>
                  </>
                )}
              </p>
            </div>

            <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12px] font-medium text-blue/70">
              <li className="inline-flex items-center gap-1.5"><ShieldCheck size={13} className="text-yellow" aria-hidden="true" />Thông tin được bảo mật</li>
              <li className="inline-flex items-center gap-1.5"><Lock size={13} className="text-yellow" aria-hidden="true" />Kết nối mã hóa</li>
            </ul>

            <p className="mt-3 text-center text-xs text-blue/70">
              <Link href="/" className="-my-2 inline-block py-2 hover:text-yellow">
                <span aria-hidden="true">← </span>Quay về trang chủ
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

function Field({
  name,
  label,
  type,
  placeholder,
  error,
  autoComplete,
  className = "",
}: {
  name: string;
  label: string;
  type: string;
  autoComplete?: string;
  placeholder: string;
  error?: string;
  className?: string;
}) {
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  const errorId = `${name}-error`;
  return (
    <label className={`flex flex-col gap-1 ${className}`.trim()}>
      <span className="font-mono text-[12px] uppercase tracking-wider text-blue/70">
        {label}
      </span>
      <span className="relative flex">
        <input
          name={name}
          type={isPassword && visible ? "text" : type}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          placeholder={placeholder}
          required
          className={`w-full min-w-0 rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-blue outline-none focus-visible:outline-hidden transition focus:border-yellow focus:bg-white focus:ring-4 focus:ring-yellow/20 ${
            isPassword ? "pr-10" : ""
          } ${error ? "border-red-400" : "border-blue/20"}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-blue/60 transition-colors hover:text-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
          >
            {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        )}
      </span>
      {error && (
        <span id={errorId} className="flex items-center gap-1 text-[12px] text-red-700">
          <span className="flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full bg-red-500/10">
            <svg width="7" height="7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
          {error}
        </span>
      )}
    </label>
  );
}
