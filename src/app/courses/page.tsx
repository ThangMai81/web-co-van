import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import CoursesPage from "./CoursesPage";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { COURSE_CATEGORY_LABELS } from "@/lib/courseLabels";

// Chỉ các cách sắp xếp đang hiện trên giao diện: giá chưa công bố nên không nhận sort theo giá từ URL.
const SORTS = new Set(["newest", "rating-desc"]);

/** ?a=1&a=2 cho ra mảng: chỉ lấy giá trị đầu. */
function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata: Metadata = {
  alternates: { canonical: "/courses" },
  title: "Khóa học",
  description:
    "Các khóa học của Sunshine Center giúp bạn hiểu mình, chữa lành và phát triển, đồng hành cùng bạn từng bước một.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; sort?: string | string[]; search?: string | string[] }>;
}) {
  const params = await searchParams;
  // Danh mục lạ (link cũ, gõ tay) thì hiện tất cả khóa học thay vì một danh sách rỗng.
  const rawCategory = firstParam(params.category);
  const category = rawCategory && Object.hasOwn(COURSE_CATEGORY_LABELS, rawCategory) ? rawCategory : undefined;
  const rawSort = firstParam(params.sort);
  const sort = rawSort && SORTS.has(rawSort) ? rawSort : undefined;
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <CoursesPage
        category={category}
        sort={sort}
        search={firstParam(params.search)}
      />
      <SiteFooter />
    </div>
  );
}
