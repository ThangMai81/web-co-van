"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, ChevronDown } from "@/lib/icons";

const SORT_OPTIONS = [
  { value: "newest", label: "Mới nhất" },
  { value: "rating-desc", label: "Đánh giá cao nhất" },
  { value: "price-asc", label: "Giá thấp → cao" },
  { value: "price-desc", label: "Giá cao → thấp" },
];
const SELECTABLE_SORT_OPTIONS = SORT_OPTIONS.filter(
  (option) => option.value !== "price-asc" && option.value !== "price-desc",
);

export default function CourseSortSelect({
  category,
  search,
  sort,
  allowRatingSort = true,
}: {
  category?: string;
  search?: string;
  sort?: string;
  /** Chưa khóa nào có đánh giá → "Đánh giá cao nhất" cho ra đúng thứ tự "Mới nhất": ẩn đi cho khỏi gây hiểu lầm. */
  allowRatingSort?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const current =
    SORT_OPTIONS.find((o) => o.value === (sort || "newest")) ?? SORT_OPTIONS[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = SELECTABLE_SORT_OPTIONS.filter(
    (option) => allowRatingSort || option.value !== "rating-desc",
  );

  function buildHref(value: string) {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (search) query.set("search", search);
    if (value !== "newest") query.set("sort", value);
    const qs = query.toString();
    return qs ? `/courses?${qs}` : "/courses";
  }

  // Chỉ còn một cách sắp xếp → không cần nút (giống trang chương trình).
  if (options.length < 2) return null;

  return (
    <div
      className="relative"
      ref={ref}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={open ? "course-sort-options" : undefined}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-full border-2 border-blue bg-blue px-4 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-blue/90 motion-reduce:transition-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto sm:justify-start"
      >
        <ArrowUpDown size={15} />
        {/* Máy đọc màn hình: "Sắp xếp: Mới nhất" thay vì chỉ "Mới nhất" (không rõ nút để làm gì). */}
        <span className="sr-only">Sắp xếp: </span>
        {current.label}
        <ChevronDown size={15} />
      </button>

      {open && (
        <div
          id="course-sort-options"
          className="absolute left-0 top-full z-40 mt-2 w-56 overflow-hidden rounded-xl border border-blue/15 bg-white py-1 shadow-lg shadow-blue/15 sm:left-auto sm:right-0"
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              // Lựa chọn đang áp dụng chỉ khác màu nền: aria-current để máy đọc màn hình báo "hiện tại".
              aria-current={current.value === opt.value ? "true" : undefined}
              onClick={() => {
                setOpen(false);
                router.push(buildHref(opt.value), { scroll: false });
              }}
              className={`flex min-h-11 w-full items-center px-4 py-2.5 text-left text-sm font-bold transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-inset ${
                current.value === opt.value
                  ? "bg-yellow text-blue"
                  : "text-blue/80 hover:bg-blue/5"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
