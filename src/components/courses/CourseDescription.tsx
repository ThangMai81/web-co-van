"use client";

import { useId, useState } from "react";
import type { Course, CourseDetail } from "@/types/course";
import styles from "./CourseDescription.module.css";
import { CircleCheck, Sparkles } from "lucide-react";

/** So sánh câu chữ bỏ qua hoa/thường, khoảng trắng và dấu câu cuối ("…coach ước mơ." = "…coach ước mơ"). */
function sameText(a: string, b: string) {
  const normalize = (value: string) => value.trim().replace(/[\s.!…;,]+$/u, "").replace(/\s+/g, " ").toLowerCase();
  return normalize(a) === normalize(b);
}

// Lợi ích thường được nhập lại thành bản rút gọn của một "Nội dung nổi bật" (vd. "Tạo tính tự lập, chủ động").
// Coi là trùng khi ≥85% số từ của lợi ích đã có trong các điểm nổi bật cộng lại (đo trên 5 khóa: trùng 0,9–1, khác ≤0,73).
function words(value: string) {
  return value.normalize("NFC").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}
function coveredBy(item: string, candidates: string[]) {
  const itemWords = words(item);
  if (itemWords.length === 0) return false;
  const pool = new Set(candidates.flatMap(words));
  return itemWords.filter((word) => pool.has(word)).length / itemWords.length >= 0.85;
}

/** Tới 8 dòng thì hiện hết (đây là phần khách cần đọc nhất, giấu vài dòng ngắn chỉ thêm một lần bấm); dài hơn mới thu gọn còn 4. */
function shownCount(items: string[]) {
  return items.length <= 8 ? items.length : 4;
}

export default function CourseDescription({
  course,
  detail,
}: {
  course: Course;
  detail: CourseDetail | null;
}) {
  const description = course.description?.trim() ?? "";
  // Nhiều khóa nhập câu mô tả lặp lại làm gạch đầu dòng/điểm nổi bật đầu tiên → bỏ bản trùng để không đọc 2–3 lần.
  const bullets = (detail?.descriptionBullets ?? []).filter(
    (line) => line.trim() && !sameText(line, description),
  );
  const shownBullets = shownCount(bullets);
  const extraBullets = bullets.slice(shownBullets);
  const extraBulletsId = useId();
  const [expanded, setExpanded] = useState(false);
  const highlights = course.highlights.filter((item) => item.trim() && !sameText(item, description));
  const shownHighlights = shownCount(highlights);
  const extraHighlights = highlights.slice(shownHighlights);
  const extraHighlightsId = useId();
  const [highlightsExpanded, setHighlightsExpanded] = useState(false);
  const benefits = (detail?.benefits ?? []).filter(
    (item) => item.trim() && !coveredBy(item, highlights),
  );

  if (
    !description &&
    bullets.length === 0 &&
    highlights.length === 0 &&
    benefits.length === 0
  ) {
    return null;
  }

  return (
    <section>
      <span className="mb-2 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue/70"><span aria-hidden="true" className="block h-px w-8 bg-yellow" />Về khóa học</span>
      <h2 className="mb-6 font-editorial text-3xl font-bold text-blue md:text-4xl">Mô tả</h2>

      {(description || bullets.length > 0) && (
        <div className="relative overflow-hidden rounded-[1.75rem] bg-white p-6 shadow-[0_30px_60px_-40px_rgb(20_40_80/0.45)] ring-1 ring-blue/5 md:p-8">
          {description && (
            <p className="font-editorial text-xl font-semibold leading-relaxed text-blue md:text-[1.45rem]">{description}</p>
          )}

          {bullets.length > 0 && (
            <ul className={`list-disc space-y-2 pl-5 font-medium text-blue/90 ${description ? "mt-5" : ""}`}>
              {bullets.slice(0, shownBullets).map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          )}

          {extraBullets.length > 0 && (
            <div
              id={extraBulletsId}
              aria-hidden={!expanded}
              className={`${styles.extraBullets} ${expanded ? styles.expanded : ""}`}
            >
              <ul
                className={`${styles.extraBulletsInner} list-disc space-y-2 pl-5 font-medium text-blue/90`}
              >
                {extraBullets.map((line, idx) => (
                  <li key={idx + shownBullets}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {extraBullets.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-controls={extraBulletsId}
              className={`-mb-2 mt-1 py-2 text-sm font-bold text-blue underline decoration-yellow decoration-2 underline-offset-4 hover:text-yellow ${styles.toggleBtn}`}
            >
              {expanded ? "Ẩn bớt" : "Xem thêm"}
              <span aria-hidden="true" className={`${styles.toggleBtnChevron} ${expanded ? styles.toggleBtnChevronOpen : ""}`} />
            </button>
          )}
        </div>
      )}

      {highlights.length > 0 && (
        <div className="mt-5 rounded-[1.5rem] bg-white p-6 shadow-[0_24px_50px_-40px_rgb(20_40_80/0.45)] ring-1 ring-blue/5 md:p-7">
          <h3 className="mb-3 flex items-center gap-2.5 font-editorial text-xl font-bold text-blue">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blue text-yellow">
              <Sparkles size={16} aria-hidden="true" />
            </span>
            Nội dung nổi bật
          </h3>
          <ul className="list-disc space-y-1 pl-5 font-medium text-blue/90">
            {highlights.slice(0, shownHighlights).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          {extraHighlights.length > 0 && (
            <div
              id={extraHighlightsId}
              aria-hidden={!highlightsExpanded}
              className={`${styles.extraBullets} ${highlightsExpanded ? styles.expanded : ""}`}
            >
              <ul
                className={`${styles.extraBulletsInner} list-disc space-y-1 pl-5 font-medium text-blue/90`}
              >
                {extraHighlights.map((item, idx) => (
                  <li key={idx + shownHighlights}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {extraHighlights.length > 0 && (
            <button
              type="button"
              onClick={() => setHighlightsExpanded((v) => !v)}
              aria-expanded={highlightsExpanded}
              aria-controls={extraHighlightsId}
              className={`-mb-2 mt-1 py-2 text-sm font-bold text-blue underline decoration-yellow decoration-2 underline-offset-4 hover:text-yellow ${styles.toggleBtn}`}
            >
              {highlightsExpanded ? "Ẩn bớt" : "Xem thêm"}
              <span aria-hidden="true" className={`${styles.toggleBtnChevron} ${highlightsExpanded ? styles.toggleBtnChevronOpen : ""}`} />
            </button>
          )}
        </div>
      )}

      {benefits.length > 0 && (
        <div className="mt-5 rounded-[1.5rem] bg-white p-6 shadow-[0_24px_50px_-40px_rgb(20_40_80/0.45)] ring-1 ring-blue/5 md:p-7">
          <h3 className="mb-4 flex items-center gap-2.5 font-editorial text-xl font-bold text-blue">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-yellow text-blue">
              <CircleCheck size={16} aria-hidden="true" />
            </span>
            Lợi ích chương trình
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {benefits.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-blue/10 bg-blue/[0.03] p-3 font-medium text-blue/90"
              >
                <CircleCheck
                  size={18}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-yellow"
                  fill="currentColor"
                  stroke="white"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
