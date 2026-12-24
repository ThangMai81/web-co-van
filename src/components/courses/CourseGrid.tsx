"use client";

import { useEffect, useRef, useState } from "react";
import CourseCard from "./CourseCard";
import CourseHelpCard from "./CourseHelpCard";
import type { CourseListItem } from "@/types/course";

const PAGE_SIZE = 6;

export default function CourseGrid({ items }: { items: CourseListItem[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const gridRef = useRef<HTMLDivElement>(null);
  // "Xem thêm" bằng bàn phím: đưa focus tới thẻ mới đầu tiên (nút biến mất khi đã hiện hết → focus không rơi về body).
  const focusFromIndex = useRef<number | null>(null);
  useEffect(() => {
    const index = focusFromIndex.current;
    if (index === null) return;
    focusFromIndex.current = null;
    gridRef.current?.children[index]?.querySelector<HTMLElement>("a[href]")?.focus();
  }, [visible]);
  const shown = items.slice(0, visible);
  const hasMore = visible < items.length;

  return (
    <div>
      <div ref={gridRef} data-catalog-grid="" className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
        {shown.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
        {!hasMore && <CourseHelpCard itemCount={shown.length} />}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              focusFromIndex.current = visible;
              setVisible((v) => v + PAGE_SIZE);
            }}
            className="min-h-11 rounded-full border-2 border-blue bg-white px-8 py-2.5 text-sm font-bold text-blue transition hover:bg-blue hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            Xem thêm ({items.length - visible} khóa học)
          </button>
        </div>
      )}
    </div>
  );
}
