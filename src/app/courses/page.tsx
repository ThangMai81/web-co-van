import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import CoursesPage from "./CoursesPage";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";
import { COURSE_CATEGORY_LABELS } from "@/lib/courseLabels";

// Chỉ các cách sắp xếp đang hiện trên giao diện: giá chưa công bố nên không nhận sort theo giá từ URL.
const SORTS = new Set(["newest", "rating-desc"]);

/** ?a=1&a=2 cho ra mảng: chỉ lấy giá trị đầu. */
function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

type SearchParams = Promise<{ category?: string | string[]; sort?: string | string[]; search?: string | string[] }>;

async function readFilters(searchParams: SearchParams) {
  const params = await searchParams;
  // Danh mục lạ (link cũ, gõ tay) thì hiện tất cả khóa học thay vì một danh sách rỗng.
  const rawCategory = firstParam(params.category);
  const category = rawCategory && Object.hasOwn(COURSE_CATEGORY_LABELS, rawCategory) ? rawCategory : undefined;
  const rawSort = firstParam(params.sort);
  const sort = rawSort && SORTS.has(rawSort) ? rawSort : undefined;
  // Cắt như ô tìm kiếm (maxLength 100) và back-end: URL gõ tay dài không bị in lại nguyên văn hay tạo khóa cache riêng.
  const search = firstParam(params.search)?.trim().slice(0, 100).trim() || undefined;
  return { category, sort, search };
}

// Tiêu đề tab theo bộ lọc (vd. "Chữa lành · Khóa học", "Tìm “thiền” · Khóa học"): lịch sử trình duyệt và máy đọc
// màn hình phân biệt được các trang đã lọc. Canonical vẫn là /courses.
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { category, search } = await readFilters(searchParams);
  const keyword = search?.trim().slice(0, 40);
  const parts = [category && COURSE_CATEGORY_LABELS[category], keyword && `Tìm “${keyword}”`].filter(Boolean);
  return {
    alternates: { canonical: "/courses" },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      url: "/courses",
      images: [shareImageMeta("/images/courses/hero-co-yen-viet-bang-16x10.jpg", "Coach Yến Lê giảng bài bên bảng Bánh xe cuộc đời")!],
    },
    title: parts.length > 0 ? [...parts, "Khóa học"].join(" · ") : "Khóa học coach, chữa lành và trẻ em",
    description:
      "Các khóa học của Sunshine Center giúp bạn hiểu mình, chữa lành và phát triển, đồng hành cùng bạn từng bước một.",
  };
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { category, sort, search } = await readFilters(searchParams);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      {/* Khớp breadcrumb hiển thị (Trang chủ › Khóa học) như các trang /coaching, /mission. */}
      <JsonLd data={breadcrumbSchema([{ name: "Khóa học", path: "/courses" }])} />
      <CoursesPage category={category} sort={sort} search={search} />
      <SiteFooter />
    </div>
  );
}
