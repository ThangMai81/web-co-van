"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { drawJourneyCard, JOURNEY_CARD_FILE } from "@/lib/journeyCard";
import { useSwipe } from "@/lib/useSwipe";
import { formatNumber, JOURNEY_YEAR, totalSummit, WISH_YEAR, type YearTrip } from "@/lib/yearJourney";
import styles from "./YearJourney.module.css";

const EVEREST_M = 8849;
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Dãy núi vẽ bằng một nét, chỉ để trang trí. */
function Ridge() {
  return (
    <svg viewBox="0 0 400 220" className={styles.ridge} aria-hidden="true">
      <circle cx="286" cy="92" r="42" className={styles.sun} />
      <path d="M0 220 V168 L58 112 L96 146 L164 58 L214 122 L250 90 L318 160 L352 134 L400 176 V220 Z" fill="#0d1d3d" />
      <path pathLength={1} d="M0 168 L58 112 L96 146 L164 58 L214 122 L250 90 L318 160 L352 134 L400 176" className={styles.ridgeLine} />
    </svg>
  );
}

/** Mỗi đỉnh là một ngọn núi, cao đúng tỉ lệ độ cao thật. */
function Peaks({ trips }: { trips: YearTrip[] }) {
  const climbs = trips.filter((trip) => trip.summit);
  const tallest = Math.max(...climbs.map((trip) => trip.summit ?? 0));
  return (
    <ul className={styles.peaks}>
      {climbs.map((trip, i) => (
        <li key={trip.slug} style={delay(250 + i * 220)}>
          <span className={styles.peakLabel}>{formatNumber(trip.summit ?? 0)} m</span>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ height: `${((trip.summit ?? 0) / tallest) * 11}rem` }}
          >
            <path d="M50 0 L100 100 H0 Z" fill="#24407a" />
            <path d="M50 0 L64 28 L54 23 L47 31 L36 28 Z" fill="#fff" />
          </svg>
          <span className={styles.peakName}>{trip.shortTitle}</span>
        </li>
      ))}
    </ul>
  );
}

export function YearStory({ trips, name, personal }: { trips: YearTrip[]; name: string | null; personal: boolean }) {
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState<"idle" | "busy" | "error">("idle");
  const meters = totalSummit(trips);
  const heading = personal && name ? `Hành trình ${JOURNEY_YEAR} của ${name}` : `Năm ${JOURNEY_YEAR} của cộng đồng Sunshine`;
  const slides = ["mo-dau", ...trips.map((trip) => trip.slug), ...(meters > 0 ? ["do-cao"] : []), "loi-nhan", "ket"];
  const current = Math.min(index, slides.length - 1);
  const slide = slides[current];
  const trip = trips.find((item) => item.slug === slide);

  const go = (step: 1 | -1) => setIndex(Math.max(0, Math.min(slides.length - 1, current + step)));
  const swipe = useSwipe(go);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  };

  async function saveImage() {
    if (saving === "busy") return;
    setSaving("busy");
    try {
      const blob = await drawJourneyCard({
        heading,
        subtitle: personal ? "Cùng Sunshine Center" : "Những chuyến đi chúng mình đã qua",
        trips,
      });
      const file = new File([blob], JOURNEY_CARD_FILE, { type: "image/jpeg" });
      // Điện thoại: mở bảng chia sẻ (có cả "Lưu ảnh"). Máy tính: tải tệp về.
      if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
        });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = JOURNEY_CARD_FILE;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      }
      setSaving("idle");
    } catch {
      setSaving("error");
    }
  }

  return (
    <div
      role="group"
      aria-roledescription="chuỗi thẻ"
      aria-label={heading}
      className={`${styles.deck} touch-pan-y touch-pinch-zoom`}
      onKeyDown={onKeyDown}
      {...swipe}
    >
      <div className={styles.progress} aria-hidden="true">
        {slides.map((key, i) => (
          <span key={key} data-done={i <= current ? "" : undefined} />
        ))}
      </div>

      {/* key đổi theo thẻ để chuyển động vào chạy lại. */}
      <div key={slide} className={styles.slide} aria-live="polite">
        {slide === "mo-dau" && (
          <>
            <Ridge />
            <div className={styles.slideText}>
              <p className={styles.year} aria-hidden="true">
                {JOURNEY_YEAR}
              </p>
              <h2 className={styles.slideTitle} style={delay(500)}>
                {heading}
              </h2>
              <p className={styles.slideNote} style={delay(650)}>
                Bấm mũi tên hoặc vuốt để xem từng chặng.
              </p>
            </div>
          </>
        )}

        {trip && (
          <>
            <Image
              src={trip.image}
              alt={trip.alt}
              fill
              // Ảnh 4:3 cắt vào khung dọc nên phải rộng hơn khung mới đủ nét.
              sizes="(min-width: 640px) 640px, 160vw"
              className={styles.photo}
            />
            <div className={`${styles.slideText} ${styles.onPhoto}`}>
              <p className={styles.when} style={delay(150)}>
                {trip.when}
              </p>
              <h2 className={styles.slideTitle} style={delay(250)}>
                {trip.title}
              </h2>
              <p className={styles.slideNote} style={delay(380)}>
                {trip.note}
              </p>
              {(trip.summit || trip.members) && (
                <p className={styles.facts} style={delay(500)}>
                  {trip.summit && <span>{formatNumber(trip.summit)} m</span>}
                  {trip.members && <span>{trip.members} người</span>}
                </p>
              )}
            </div>
          </>
        )}

        {slide === "do-cao" && (
          <div className={styles.center}>
            <Peaks trips={trips} />
            <p className={styles.big} style={delay(900)}>
              {formatNumber(meters)} m
            </p>
            <h2 className={styles.slideNote} style={delay(1000)}>
              Tổng độ cao các đỉnh {personal ? "bạn đã tới" : "cả đoàn đã tới"}
              {meters > EVEREST_M && `, xếp chồng lên còn cao hơn Everest (${formatNumber(EVEREST_M)} m)`}.
            </h2>
          </div>
        )}

        {slide === "loi-nhan" && (
          <div className={styles.center}>
            <span className={styles.portrait} style={delay(100)}>
              <Image src="/images/coaching/hero-co-yen-ke-sach-4x3.jpg" alt="Coach Yến Lê" fill sizes="240px" className="object-cover" />
            </span>
            {/* Lời có thật ở đầu trang Sứ mệnh, không viết thêm. */}
            <blockquote className={styles.quote} style={delay(350)}>
              “Bạn đến với cuộc đời này bạn là một mặt trời, và cuộc đời cần bạn và nguồn ánh sáng chỉ riêng bạn mới có mà
              thôi.”
            </blockquote>
            <p className={styles.when} style={delay(600)}>
              Coach Yến Lê
            </p>
          </div>
        )}

        {slide === "ket" && (
          <div className={styles.center}>
            <h2 className={styles.slideTitle} style={delay(100)}>
              Cảm ơn bạn đã đi cùng năm {JOURNEY_YEAR}
            </h2>
            <ul className={styles.recap}>
              {trips.map((item, i) => (
                <li key={item.slug} style={delay(250 + i * 110)}>
                  <span>{item.shortTitle}</span>
                  <span>{item.summit ? `${formatNumber(item.summit)} m` : item.when}</span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={saveImage} aria-disabled={saving === "busy"} className={styles.primary} style={delay(750)}>
              <Download size={18} aria-hidden="true" />
              {saving === "busy" ? "Đang tạo ảnh…" : "Lưu thành ảnh"}
            </button>
            <a href="#loi-hen" className={styles.textLink} style={delay(850)}>
              Hẹn một chuyến năm {WISH_YEAR}
            </a>
            <p role="status" className="min-h-6 text-sm text-white">
              {saving === "error" && "Chưa tạo được ảnh. Bạn thử lại giúp mình nhé."}
            </p>
          </div>
        )}
      </div>

      <div className={styles.controls}>
        <button type="button" aria-label="Thẻ trước" aria-disabled={current === 0} onClick={() => go(-1)}>
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <span className="text-sm tabular-nums text-white/80">
          {current + 1}/{slides.length}
        </span>
        <button type="button" aria-label="Thẻ sau" aria-disabled={current === slides.length - 1} onClick={() => go(1)}>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
