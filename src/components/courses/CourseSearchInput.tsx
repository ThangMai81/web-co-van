"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "@/lib/icons";

export default function CourseSearchInput({
  category,
  sort,
  search,
}: {
  category?: string;
  sort?: string;
  search?: string;
}) {
  const [value, setValue] = useState(search || "");
  const [syncedSearch, setSyncedSearch] = useState(search);
  const router = useRouter();

  // URL đổi (bấm lọc khác, quay lại trang) thì ô tìm hiện đúng từ khóa — chỉnh ngay lúc render, không cần effect.
  if (search !== syncedSearch) {
    setSyncedSearch(search);
    setValue(search || "");
  }

  function handleSearch(nextValue = value) {
    const query = new URLSearchParams();
    if (category) query.set("category", category);
    if (sort) query.set("sort", sort);
    if (nextValue.trim()) query.set("search", nextValue.trim());
    const qs = query.toString();
    router.push(qs ? `/courses?${qs}` : "/courses", { scroll: false });
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        handleSearch();
      }}
      className="flex min-h-11 min-w-0 w-full items-center gap-2 rounded-full border-2 border-blue/20 bg-white px-4 focus-within:border-blue focus-within:ring-2 focus-within:ring-yellow focus-within:ring-offset-2 focus-within:ring-offset-white lg:w-auto"
    >
      <Search size={16} className="shrink-0 text-blue/70" />
      <input
        type="search"
        enterKeyHint="search"
        maxLength={100}
        aria-label="Tìm khóa học"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          // Xóa hết chữ (kể cả bằng nút × của trình duyệt) thì bỏ lọc tìm kiếm luôn.
          if (!e.target.value && search) handleSearch("");
        }}
        placeholder="Tên khóa, giảng viên, lịch học…"
        className="min-w-0 flex-1 self-stretch bg-transparent text-sm font-medium text-blue outline-none focus-visible:outline-hidden placeholder:text-blue/40 sm:w-auto sm:flex-1 lg:w-60 lg:flex-none"
      />
    </form>
  );
}
