"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import type { Holiday } from "@/lib/holiday";
import type { UserJourney } from "@/lib/holidayJourney";
import { JOURNEY_PATH, JOURNEY_YEAR } from "@/lib/yearJourney";

type Props = { holiday: Holiday; name: string; journey: UserJourney; onClose: () => void };

export function JourneyDialog({ holiday, name, journey, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const christmas = holiday.kind === "giang-sinh";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="holiday-journey-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="holiday-journey"
    >
      <div className="holiday-journey__head">
        <button type="button" aria-label="Đóng phần nhìn lại hành trình" onClick={onClose} className="holiday-journey__close">
          <X size={20} aria-hidden="true" />
        </button>
        <p className="text-sm font-bold text-yellow">{christmas ? `Giáng sinh ${holiday.year}` : `Khép lại năm ${holiday.year}`}</p>
        <h2 id="holiday-journey-title" className="mt-1 pr-10 font-display text-2xl font-bold leading-tight text-white">
          {journey.isSample ? `${name}, cùng nhìn lại năm ${holiday.year}` : `${name}, đây là hành trình của bạn`}
        </h2>
        <p className="mt-2 text-sm leading-6 text-white/80">
          {journey.isSample
            ? "Những chuyến đi của cộng đồng Sunshine Center trong năm qua."
            : christmas
            ? "Mùa Giáng sinh này, mời bạn dừng lại một chút và nhìn về những chặng đường đã qua."
            : `Năm ${holiday.year} khép lại, mời bạn nhìn về những chặng đường đã qua.`}
        </p>
      </div>

      <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-7">
        <ol className="holiday-journey__list">
          {journey.moments.map((moment) => (
            <li key={moment.id}>
              <Link href={moment.href} onClick={onClose} className="holiday-journey__item">
                <Image src={moment.image} alt="" width={112} height={84} sizes="112px" className="holiday-journey__photo" />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-blue/70">{moment.when}</span>
                  <span className="block font-bold leading-snug text-blue">{moment.title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-ink/75">{moment.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href={holiday.year === JOURNEY_YEAR ? JOURNEY_PATH : "/gallery"}
            onClick={onClose}
            className="rounded-full bg-yellow px-6 py-3 text-sm font-bold text-blue transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            {holiday.year === JOURNEY_YEAR ? `Xem hành trình ${JOURNEY_YEAR}` : "Xem lại ảnh"}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-5 py-3 text-sm font-bold text-blue transition hover:bg-blue/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Bỏ qua
          </button>
        </div>
      </div>
    </dialog>
  );
}
