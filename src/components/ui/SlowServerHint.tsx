"use client";

import { useEffect, useState } from "react";

/**
 * Chỉ render khi đang gửi. Back-end (gói miễn phí) ngủ khi vắng khách, lần gọi đầu có thể mất ~1 phút:
 * sau vài giây chờ thì giải thích để khách không tưởng form bị treo mà đóng trang.
 */
export function SlowServerHint({ delayMs = 6000, className = "" }: { delayMs?: number; className?: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);
  return (
    <p role="status" aria-live="polite" className={`text-xs leading-5 text-blue/70 ${className}`.trim()}>
      {slow ? "Máy chủ đang khởi động lại sau thời gian nghỉ, có thể mất khoảng 1 phút. Bạn vui lòng giữ trang này nhé." : ""}
    </p>
  );
}
