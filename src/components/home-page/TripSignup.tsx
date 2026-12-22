"use client";

import Image from "next/image";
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

/** true khi chuyến đã khởi hành (tự cập nhật mỗi phút). */
export function useTripDeparted() {
  return useSyncExternalStore(subscribeMinute, hasDeparted, hasDeparted);
}

/** Nhãn nhỏ phía trên tiêu đề khối chuyến đi. */
export function TripEyebrow() {
  return <>{useTripDeparted() ? "Chuyến đi gần nhất" : "Chuyến đi tiếp theo"}</>;
}

/** Tiêu đề hộp bên phải: sau ngày khởi hành không còn mời "đăng ký" chuyến đã đi. */
export function TripSignupTitle() {
  return <>{useTripDeparted() ? "Đồng hành chuyến tiếp theo" : "Đăng ký đồng hành"}</>;
}

const TRIP_MOMENTS = [
  { src: "/images/programs/community/fansipan-t12-dinh-le-thuong-co-2x1.jpg", alt: "Cả đoàn dự lễ thượng cờ trên đỉnh Fansipan giữa biển mây" },
  { src: "/images/programs/community/fansipan-t12-duong-len-nam-tay-2x1.jpg", alt: "Các thành viên nắm tay nhau giơ cao trên sườn núi" },
  { src: "/images/programs/community/fansipan-t12-lan-rung-ca-doan-2x1.jpg", alt: "Cả đoàn đeo vòng hoa hướng dương chụp ảnh chung ở Lan Rừng Retreat" },
];

/** Sau ngày khởi hành: ba ảnh thật của chuyến đi, bấm vào để xem nhật ký hành trình. */
export function TripMoments() {
  if (!useTripDeparted()) return null;
  return (
    <div className="mt-6">
      <div className="mb-3 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-white/60">
        Khoảnh khắc chuyến đi
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {TRIP_MOMENTS.map((m) => (
          <li key={m.src}>
            <Link
              href="/programs/chinh-phuc-fansipan-thang-12-2026#program-diary"
              className="group relative block aspect-[4/3] overflow-hidden rounded-lg ring-1 ring-white/10 transition hover:ring-yellow/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
            >
              <Image
                src={m.src}
                alt={m.alt}
                fill
                // Ảnh 2:1 cắt vào khung 4:3 nên cần rộng gấp 1,5 lần khung mới đủ nét.
                sizes="(min-width: 1024px) 23rem, 45vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/gallery"
        className="mt-3 inline-block py-1.5 text-sm font-semibold text-white underline decoration-yellow decoration-2 underline-offset-4 transition hover:text-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
      >
        Xem cả thư viện ảnh&nbsp;→
      </Link>
    </div>
  );
}

/**
 * Phần đăng ký của khối "Chuyến đi tiếp theo".
 * Sau ngày khởi hành không mời "Đăng ký ngay" cho chuyến đã đi nữa, mà mời nhận thông báo chuyến tiếp theo.
 */
export function TripSignup() {
  const departed = useTripDeparted();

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
          href="/programs/chinh-phuc-fansipan-thang-12-2026#program-diary"
          className="mt-3 block w-full rounded-full border border-white/25 px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-yellow hover:text-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          Xem lại hành trình tháng 12
        </Link>
      </>
    );
  }

  return (
    <>
      <div className="mb-5">
        <div className="mb-2 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-white/60">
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
