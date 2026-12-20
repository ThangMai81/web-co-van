"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

// Back-end Render Free có thể đang thức dậy (~1 phút): tự tải lại vài lần với khoảng chờ tăng dần.
const AUTO_RETRY_DELAYS_S = [8, 15, 25];

export default function CatalogListUnavailable() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const retryRequested = useRef(false);
  const [autoAttempts, setAutoAttempts] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!isPending) retryRequested.current = false;
  }, [isPending]);

  const handleRetry = () => {
    if (retryRequested.current) return;
    retryRequested.current = true;
    startTransition(() => router.refresh());
  };

  useEffect(() => {
    if (isPending) return;
    const delay = AUTO_RETRY_DELAYS_S[autoAttempts];
    if (delay === undefined) {
      const done = window.setTimeout(() => setSecondsLeft(null), 0);
      return () => window.clearTimeout(done);
    }
    let left = delay;
    const first = window.setTimeout(() => setSecondsLeft(left), 0);
    const timer = window.setInterval(() => {
      left -= 1;
      if (left > 0) {
        setSecondsLeft(left);
        return;
      }
      window.clearInterval(timer);
      setSecondsLeft(0);
      setAutoAttempts((n) => n + 1);
      startTransition(() => router.refresh());
    }, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [autoAttempts, isPending, router]);

  const autoRetrying = secondsLeft !== null;

  return (
    <section
      aria-labelledby="catalog-list-unavailable-heading"
      className="rounded-3xl border border-blue/10 bg-white p-6 text-center shadow-sm sm:p-8"
    >
      <div role="alert">
        <h2
          id="catalog-list-unavailable-heading"
          className="text-xl font-bold leading-tight text-blue sm:text-2xl"
        >
          {autoRetrying ? "Đang tải danh sách…" : "Chưa tải được danh sách"}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue/75 sm:text-base sm:leading-7" aria-live="polite">
          {autoRetrying
            ? isPending || secondsLeft === 0
              ? "Đang tải lại…"
              : `Máy chủ đang khởi động lại sau một lúc nghỉ. Danh sách sẽ tự tải lại sau ${secondsLeft} giây.`
            : "Bạn có thể chờ một lúc rồi thử lại. Nếu mất kết nối mạng, hãy thử khi mạng hoạt động trở lại."}
        </p>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={handleRetry}
          // aria-disabled (không dùng disabled): đang thử lại mà nút bị disabled thì focus rơi khỏi nút,
          // người dùng bàn phím mất chỗ. handleRetry đã tự bỏ qua bấm lặp.
          aria-disabled={isPending || undefined}
          aria-busy={isPending}
          className="min-h-11 rounded-full bg-blue px-6 py-3 text-base font-semibold text-white hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {isPending ? "Đang thử lại…" : autoRetrying ? "Tải lại ngay" : "Thử lại"}
        </button>
        <Link
          href="/#chon-khoa-hoc-hay-chuong-trinh"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-blue/20 px-6 py-3 text-center text-base font-semibold text-blue hover:bg-blue/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Chọn khóa học hoặc chương trình
        </Link>
      </div>
    </section>
  );
}
