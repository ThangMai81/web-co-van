"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import AuthScene from "@/components/auth/AuthScene";
import Link from "next/link";
import motion from "@/components/auth/AuthMotion.module.css";
import { useRouter } from "next/navigation";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { friendlyError } from "@/lib/friendlyError";
import { Eye, EyeOff } from "lucide-react";
import { SlowServerHint } from "@/components/ui/SlowServerHint";
import { viValidationProps } from "@/lib/viValidation";

export function ResetPassword({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Một nút "hiện" dùng chung cho cả 2 ô, để khách so được hai mật khẩu đã gõ.
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  // Form (và nút đang được focus) được thay bằng khối "Thành công!": chuyển focus tới tiêu đề đó để máy đọc màn hình
  // đọc kết quả, thay vì focus rơi về đầu trang trong lúc chờ chuyển sang trang đăng nhập.
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (success) successHeadingRef.current?.focus();
  }, [success]);
  // Liên kết hết hạn/không hợp lệ: gõ lại mật khẩu cũng vô ích → chỉ đường xin liên kết mới.
  const [linkExpired, setLinkExpired] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError("");

    if (password !== confirmPassword) {
      setError("Mật khẩu nhập lại không khớp");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password/${token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        },
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Không thể đặt lại mật khẩu");

      setSuccess(true);
      setTimeout(() => router.push("/sign-in"), 1800);
    } catch (err) {
      const message = friendlyError(err, "Có lỗi xảy ra, vui lòng thử lại.");
      setError(message);
      if (/hết hạn|không hợp lệ/i.test(message)) setLinkExpired(true);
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
              Một mật khẩu mới, một khởi đầu mới.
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
              {success ? (
                <div className={`${motion.successIn} py-2 text-center`}>
                  <h1 ref={successHeadingRef} tabIndex={-1} id="noi-dung" className="mb-2 font-display text-xl font-bold text-blue focus:outline-hidden">
                    Thành công!
                  </h1>
                  <p className="text-sm text-blue/70">
                    Mật khẩu đã được đặt lại. Đang chuyển bạn tới trang đăng
                    nhập…
                  </p>
                </div>
              ) : (
                <>
                  <h1 id="noi-dung" className="mb-2 font-display text-xl font-bold text-blue">
                    Đặt mật khẩu mới
                  </h1>
                  <p className="mb-5 text-sm text-blue/70">
                    Nhập mật khẩu mới cho tài khoản của bạn.
                  </p>

                  <form {...viValidationProps} onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[12px] uppercase tracking-wider text-blue/70">
                        Mật khẩu mới
                      </span>
                      <span className="relative flex">
                        <input
                          type={showPasswords ? "text" : "password"}
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          minLength={6}
                          placeholder="••••••••"
                          className={`${motion.input} w-full min-w-0 rounded-xl border border-blue/15 bg-cream/40 py-2.5 pl-3.5 pr-10 text-sm text-blue outline-none focus-visible:outline-hidden transition focus:border-yellow focus:bg-white focus:ring-4 focus:ring-yellow/20`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswords((v) => !v)}
                          aria-label={showPasswords ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          aria-pressed={showPasswords}
                          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-blue/60 transition-colors hover:text-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
                        >
                          {showPasswords ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                        </button>
                      </span>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="font-mono text-[12px] uppercase tracking-wider text-blue/70">
                        Nhập lại mật khẩu
                      </span>
                      <span className="relative flex">
                        <input
                          type={showPasswords ? "text" : "password"}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          minLength={6}
                          placeholder="••••••••"
                          className={`${motion.input} w-full min-w-0 rounded-xl border border-blue/15 bg-cream/40 py-2.5 pl-3.5 pr-10 text-sm text-blue outline-none focus-visible:outline-hidden transition focus:border-yellow focus:bg-white focus:ring-4 focus:ring-yellow/20`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswords((v) => !v)}
                          aria-label={showPasswords ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                          aria-pressed={showPasswords}
                          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-blue/60 transition-colors hover:text-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
                        >
                          {showPasswords ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                        </button>
                      </span>
                    </label>

                    <button
                      type="submit"
                      // aria-disabled (không dùng disabled) trong lúc gửi: nút giữ được focus bàn phím, nhất là khi gửi lỗi.
                      aria-disabled={loading || undefined}
                      className={`${motion.submit} mt-2 rounded-full bg-yellow py-3 font-bold shadow-md shadow-yellow/30 font-mono text-xs uppercase tracking-wider text-blue transition-colors hover:brightness-95 aria-disabled:cursor-wait aria-disabled:opacity-60`}
                    >
                      {loading ? "Đang xử lý…" : "Đặt lại mật khẩu"}
                    </button>
                    {loading && <SlowServerHint className="text-center" />}
                  </form>
                  {linkExpired && (
                    <p className="mt-4 rounded-xl bg-yellow/15 px-4 py-3 text-sm text-blue">
                      Liên kết này đã hết hạn hoặc đã được dùng.{" "}
                      <Link href="/forgot-password" className="font-bold underline underline-offset-2 hover:text-[#8a6300]">
                        Gửi lại liên kết mới
                      </Link>
                    </p>
                  )}
                </>
              )}
            </div>

            <p
              className={`${motion.formEnter} mt-3 text-center text-xs text-blue/70`}
              style={{ "--d": "420ms" } as React.CSSProperties}
            >
              <Link href="/sign-in" className="-my-2 inline-block py-2 hover:text-yellow">
                <span aria-hidden="true">← </span>Quay lại đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
