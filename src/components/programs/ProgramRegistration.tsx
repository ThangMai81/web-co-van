"use client";

import Link from "next/link";
import type { ProgramRegistration as Registration } from "@/types/program";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { contactHref } from "@/lib/contactHref";

const REGISTRATION_STEPS = [
  { step: "01", label: "Liên hệ", desc: "Gọi hoặc nhắn tin cho Sunshine Center qua số hotline bên dưới." },
  { step: "02", label: "Tư vấn", desc: "Đội ngũ sẽ tư vấn chi tiết về chương trình, lịch trình và những điều cần chuẩn bị." },
  { step: "03", label: "Xác nhận", desc: "Xác nhận tham gia và hoàn tất thủ tục đăng ký theo hướng dẫn." },
];

export default function ProgramRegistration({
  registration,
  image,
  title,
  hideRepeatedImage = false,
}: {
  registration: Registration;
  image: string;
  title: string;
  hideRepeatedImage?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Hiện sẵn trong HTML; chỉ ẩn để chạy hiệu ứng khi JS đã sẵn sàng và khối còn nằm dưới màn hình.
  const [phase, setPhase] = useState<"static" | "hidden" | "shown">("static");
  const visible = phase !== "hidden";

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let prefersReduced = false;
    try { prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { /* noop */ }
    if (prefersReduced || el.getBoundingClientRect().top < window.innerHeight) return;
    const hide = window.setTimeout(() => setPhase((p) => (p === "static" ? "hidden" : p)), 0);
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setPhase("shown"); observer.disconnect(); } },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => {
      window.clearTimeout(hide);
      observer.disconnect();
    };
  }, []);

  const seatsLeft =
    registration.seatsTotal != null
      ? registration.seatsTotal - (registration.seatsTaken || 0)
      : null;

  return (
    <div
      ref={ref}
      className={`mt-8 overflow-hidden rounded-2xl border-2 border-yellow bg-blue text-white shadow-xl shadow-blue/15 transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
    >
      {!hideRepeatedImage && (
        <div className="relative aspect-[3/1] w-full bg-blue/5">
          <Image
            src={image}
            alt={title}
            fill
            sizes="(min-width: 896px) 848px, calc(100vw - 3rem)"
            className="object-contain object-center"
          />
        </div>
      )}
      <div className="p-6 sm:p-8">
        <h2 className="mb-1 font-editorial text-3xl font-bold md:text-4xl">Đăng ký tham gia</h2>
        <p className="mb-5 text-sm font-medium text-white/60">
          Quy trình đơn giản, chúng tôi sẽ hỗ trợ bạn từng bước.
        </p>

        {/* Quy trình 3 bước */}
        <ol className="mb-6 grid gap-4 sm:grid-cols-3">
          {REGISTRATION_STEPS.map((s, i) => (
            <li
              key={s.step}
              className={`rounded-xl border border-white/15 bg-white/5 p-4 transition-all duration-500 ease-out ${
                visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              }`}
              style={{ transitionDelay: `${150 + i * 100}ms` }}
            >
              <div className="mb-2 font-editorial text-3xl font-bold italic leading-none text-yellow">{s.step}</div>
              <div className="mb-1 font-bold text-white">{s.label}</div>
              <p className="text-xs leading-relaxed text-white/65">{s.desc}</p>
            </li>
          ))}
        </ol>

        <div className="flex flex-wrap items-center gap-4 border-t border-white/15 pt-5">
          {seatsLeft !== null && (
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">
              Còn {seatsLeft}/{registration.seatsTotal} chỗ
            </span>
          )}
          {registration.deadline && (
            <span className="text-sm font-medium text-white/70">
              Hạn đăng ký:{" "}
              {new Date(registration.deadline).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {registration.contactPhone ? (
            <a
              href={`tel:${registration.contactPhone}`}
              className="inline-flex min-h-11 items-center rounded-full bg-yellow px-8 py-3 font-bold text-blue transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue"
            >
              Gọi để đăng ký
            </a>
          ) : (
            <p className="text-sm font-medium text-white/70">
              Vui lòng liên hệ Sunshine Center để nhận hướng dẫn đăng ký.
            </p>
          )}
          {/* Cách không cần gọi điện (máy tính, hoặc khách ngại gọi): để lại thông tin ở form liên hệ trang chủ. */}
          <Link
            href={contactHref({ concern: "chuyen_di_trai_nghiem", askAbout: `chương trình ${title}` })}
            className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:border-yellow hover:text-yellow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue"
          >
            Để lại thông tin, chúng tôi gọi lại
          </Link>
          {registration.contactPhone && (
            <span className="text-sm font-medium text-white/60">
              Hotline: <span className="font-bold text-white">{registration.contactPhone}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
