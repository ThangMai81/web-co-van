"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { DEPARTURE, TripCountdown } from "./TripCountdown";
import { TripRegistrationDialog } from "./TripRegistrationDialog";
import { PRESET_CONCERN_EVENT } from "./InquiryForm";

// Kiểm tra lại mỗi phút để khối tự chuyển trạng thái khi tới giờ khởi hành mà không cần tải lại trang.
function subscribeMinute(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}
const hasDeparted = () => Date.now() >= DEPARTURE;

/**
 * Phần đăng ký của khối "Chuyến đi tiếp theo".
 * Sau ngày khởi hành không mời "Đăng ký ngay" cho chuyến đã đi nữa, mà mời nhận thông báo chuyến tiếp theo.
 */
export function TripSignup() {
  const departed = useSyncExternalStore(subscribeMinute, hasDeparted, hasDeparted);

  if (departed) {
    return (
      <>
        <div className="mb-5">
          <TripCountdown />
        </div>
        <p className="mb-4 text-sm font-medium text-white/75">
          Lịch chuyến tiếp theo sẽ được cập nhật sớm. Để lại thông tin, Sunshine sẽ báo bạn ngay khi mở đăng ký.
        </p>
        <Link
          href="/#lien-he"
          // Chọn sẵn "Tham gia chuyến đi, trải nghiệm" trong form liên hệ ngay bên dưới.
          onClick={() =>
            window.dispatchEvent(new CustomEvent(PRESET_CONCERN_EVENT, { detail: "chuyen_di_trai_nghiem" }))
          }
          className="block w-full rounded-full bg-yellow px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          Nhận thông báo chuyến tiếp theo
        </Link>
        <Link
          href="/programs"
          className="mt-3 block w-full rounded-full border border-white/25 px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-yellow hover:text-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          Xem các chương trình khác
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="mb-5">
        <div className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">
          Còn lại đến ngày khởi hành
        </div>
        <TripCountdown />
      </div>
      <p className="mb-4 text-sm font-medium text-white/60">
        Số chỗ có hạn — ưu tiên đăng ký sớm để giữ chỗ.
      </p>
      <TripRegistrationDialog />
    </>
  );
}
