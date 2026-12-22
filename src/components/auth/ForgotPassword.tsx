"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import AuthScene from "@/components/auth/AuthScene";
import Link from "next/link";
import motion from "@/components/auth/AuthMotion.module.css";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { friendlyError } from "@/lib/friendlyError";
import { SlowServerHint } from "@/components/ui/SlowServerHint";
import { viValidationProps } from "@/lib/viValidation";
import { authHrefKeepingNext } from "@/lib/signInHref";

const noSubscribe = () => () => {};
const readSearch = () => window.location.search;
const noSearch = () => "";

export function ForgotPassword() {
  // Giữ ?next= khi quay lại trang đăng nhập (server render trả link gốc, trình duyệt gắn thêm sau khi hydrate).
  const signInBackHref = authHrefKeepingNext("/sign-in", useSyncExternalStore(noSubscribe, readSearch, noSearch));
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  // Khi form đổi sang khối "Kiểm tra email" (hoặc ngược lại), nút đang được focus biến mất và focus rơi về đầu trang:
  // chuyển focus tới tiêu đề mới / ô email để người dùng bàn phím và máy đọc màn hình biết chuyện gì vừa xảy ra.
  const focusAfterSwap = useRef(false);
  const sentHeadingRef = useRef<HTMLHeadingElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focusAfterSwap.current) return;
    focusAfterSwap.current = false;
    (sent ? sentHeadingRef.current : emailInputRef.current)?.focus();
  }, [sent]);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Có lỗi xảy ra, vui lòng thử lại.");

      focusAfterSwap.current = true;
      setSent(true);
    } catch (err) {
      setError(friendlyError(err, "Có lỗi xảy ra, vui lòng thử lại."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <StatusBanner
        show={!!error}
        variant="error"
        message={error}
        onClose={() => setError("")}
      />
      <main className="grid h-svh overflow-hidden md:grid-cols-2">
        <div className="relative hidden h-full overflow-hidden md:block">
          <AuthScene />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-blue/95 via-blue/30 to-transparent" />
          <div aria-hidden="true" className={motion.sunSweep} />
          <div className="absolute inset-x-0 bottom-0 p-10 lg:p-14">
            <div
              className={`${motion.rise} mb-4 flex items-center gap-3 font-mono text-sm uppercase tracking-widest text-yellow`}
              style={{ "--d": "200ms" } as React.CSSProperties}
            >
              <span className={`${motion.kickerLine} block h-px w-6 bg-yellow`} />
              Sunshine Center
            </div>
            <p
              className={`${motion.rise} max-w-md text-balance font-display text-3xl font-bold leading-tight text-white lg:text-4xl`}
              style={{ "--d": "380ms" } as React.CSSProperties}
            >
              Đừng lo, mỗi vấp ngã nhỏ đều có cách quay lại.
            </p>
            <p
              className={`${motion.rise} mt-4 max-w-sm text-sm text-white/90`}
              style={{ "--d": "620ms" } as React.CSSProperties}
            >
              Chỉ vài bước nữa, bạn sẽ truy cập lại được tài khoản của mình.
            </p>
          </div>
        </div>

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
              className={`${motion.formEnter} mb-3 flex items-center justify-center gap-2.5`}
              style={{ "--d": "100ms" } as React.CSSProperties}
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
                <div lang="en" className="text-center font-mono text-[9px] uppercase tracking-widest text-yellow">
                  Values Create Brand
                </div>
              </div>
            </Link>

            <div
              className={`${motion.formEnter} rounded-2xl border border-blue/10 bg-white/95 p-6 shadow-2xl shadow-blue/10 backdrop-blur`}
              style={{ "--d": "260ms" } as React.CSSProperties}
            >
              {sent ? (
                <div className={`${motion.successIn} py-2 text-center`}>
                  <div className={`${motion.iconPop} mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-yellow/15`}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M4 7l8 6 8-6M4 7v10a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2z"
                        stroke="#142850"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h1 ref={sentHeadingRef} tabIndex={-1} id="noi-dung" className="mb-2 font-display text-xl font-bold text-blue focus:outline-hidden">
                    Kiểm tra email của bạn
                  </h1>
                  <p className="text-sm text-blue/70">
                    Nếu email{" "}
                    <span className="font-semibold text-blue">{email}</span> tồn
                    tại trong hệ thống, chúng tôi đã gửi liên kết đặt lại mật
                    khẩu. Liên kết có hiệu lực trong 15 phút.
                  </p>
                  <p className="mt-3 text-xs text-blue/70">
                    Thư gửi từ &ldquo;Sunshine Center&rdquo;. Không thấy email? Kiểm tra
                    thêm mục Spam/Quảng cáo trong hộp thư.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      focusAfterSwap.current = true;
                      setSent(false);
                    }}
                    className="mt-4 text-sm font-bold text-blue underline underline-offset-2 hover:text-[#8a6300] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
                  >
                    Nhập sai email? Dùng email khác
                  </button>
                  <p className="mt-1 text-xs text-blue/60">Mỗi email chỉ gửi lại được sau 1 phút.</p>
                </div>
              ) : (
                <>
                  <h1 id="noi-dung" className="mb-2 font-display text-xl font-bold text-blue">
                    Quên mật khẩu?
                  </h1>
                  <p className="mb-5 text-sm text-blue/70">
                    Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để bạn đặt
                    lại mật khẩu.
                  </p>

                  <form {...viValidationProps} onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[12px] uppercase tracking-wider text-blue/70">
                        Email
                      </span>
                      <input
                        ref={emailInputRef}
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="ban@email.com"
                        className={`${motion.input} rounded-xl border border-blue/15 bg-cream/40 px-3.5 py-2.5 text-sm text-blue outline-none focus-visible:outline-hidden transition focus:border-yellow focus:bg-white focus:ring-4 focus:ring-yellow/20`}
                      />
                    </label>

                    <button
                      type="submit"
                      // aria-disabled (không dùng disabled) trong lúc gửi: nút giữ được focus bàn phím, nhất là khi gửi lỗi.
                      aria-disabled={loading || undefined}
                      className={`${motion.submit} mt-2 rounded-full bg-yellow py-3 font-bold shadow-md shadow-yellow/30 font-mono text-xs uppercase tracking-wider text-blue transition-colors hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-60`}
                    >
                      {loading ? "Đang gửi…" : "Gửi liên kết đặt lại"}
                    </button>
                    {loading && <SlowServerHint className="text-center" />}
                  </form>
                </>
              )}
            </div>

            <p
              className={`${motion.formEnter} mt-3 text-center text-xs text-blue/70`}
              style={{ "--d": "420ms" } as React.CSSProperties}
            >
              <Link href={signInBackHref} className="-my-2 inline-block py-2 hover:text-yellow">
                <span aria-hidden="true">← </span>Quay lại đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
