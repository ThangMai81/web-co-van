"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Back-end Render Free ngủ sau một lúc không ai vào, cần ~1 phút để thức dậy.
// Thay vì bắt người xem bấm "Thử lại", trang tự thử lại vài lần với khoảng chờ tăng dần.
const AUTO_RETRY_DELAYS_S = [6, 12, 20];
const RESET_AFTER_MS = 3 * 60_000;
const STORAGE_KEY = "sunshine-detail-retry";

type RetryState = { path: string; attempts: number; at: number };

function readAttempts(path: string): number {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const saved = JSON.parse(raw) as RetryState;
    if (saved.path !== path || Date.now() - saved.at > RESET_AFTER_MS) return 0;
    return saved.attempts;
  } catch {
    return 0;
  }
}

function saveAttempts(path: string, attempts: number) {
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ path, attempts, at: Date.now() } satisfies RetryState),
    );
  } catch {
    // Không lưu được (chế độ riêng tư...): vẫn tự thử lại trong lần hiển thị này.
  }
}

export default function DetailRouteUnavailable({
  onRetry,
}: {
  onRetry: () => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const retryRef = useRef(onRetry);
  useEffect(() => {
    retryRef.current = onRetry;
  }, [onRetry]);

  useEffect(() => {
    const path = window.location.pathname;
    const attempts = readAttempts(path);
    const delay = AUTO_RETRY_DELAYS_S[attempts];
    if (delay === undefined) return;

    let left = delay;
    const first = window.setTimeout(() => setSecondsLeft(left), 0);
    const timer = window.setInterval(() => {
      left -= 1;
      if (left > 0) {
        setSecondsLeft(left);
        return;
      }
      window.clearInterval(timer);
      saveAttempts(path, attempts + 1);
      setSecondsLeft(0);
      retryRef.current();
    }, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);

  const autoRetrying = secondsLeft !== null;

  return (
    <main className="flex min-h-svh items-center justify-center bg-white px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-blue/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue/70">
          Sunshine Center
        </p>
        <h1 className="mt-3 text-2xl font-bold leading-tight text-blue sm:text-3xl">
          {autoRetrying ? "Đang tải nội dung…" : "Chưa thể tải nội dung"}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-blue/75" aria-live="polite">
          {autoRetrying
            ? secondsLeft && secondsLeft > 0
              ? `Máy chủ đang khởi động lại sau một lúc nghỉ. Trang sẽ tự tải lại sau ${secondsLeft} giây.`
              : "Đang tải lại trang…"
            : "Trang này tạm thời chưa tải được. Bạn có thể thử lại hoặc về trang chủ. Nếu thử lại vẫn chưa tải được, bạn vui lòng chờ một lúc rồi thử lại."}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-11 rounded-full bg-blue px-6 py-3 text-base font-semibold text-white hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-wait disabled:opacity-70"
          >
            {autoRetrying ? "Tải lại ngay" : "Thử lại"}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-blue/20 px-6 py-3 text-base font-semibold text-blue hover:bg-blue/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Về trang chủ
          </Link>
        </div>
      </section>
    </main>
  );
}
