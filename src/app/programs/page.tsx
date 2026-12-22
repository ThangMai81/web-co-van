import type { Metadata } from "next";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import ProgramsPage from "./ProgramsPage";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/programLabels";
import type { ProgramCategory, ProgramStatus } from "@/types/program";

// Chỉ các cách sắp xếp đang hiện trên giao diện: giá chưa công bố nên không nhận sort theo giá từ URL.
const SORTS = new Set(["newest"]);

/** ?a=1&a=2 cho ra mảng: chỉ lấy giá trị đầu. */
function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** Giá trị lọc lạ (link cũ, gõ tay) thì bỏ qua — hiện như "Tất cả" thay vì một danh sách rỗng. */
function known(value: string | string[] | undefined, allowed: (key: string) => boolean) {
  const raw = firstParam(value);
  return raw && allowed(raw) ? raw : undefined;
}

type SearchParams = Promise<{ category?: string | string[]; status?: string | string[]; sort?: string | string[] }>;

async function readFilters(searchParams: SearchParams) {
  const params = await searchParams;
  return {
    category: known(params.category, (key) => Object.hasOwn(CATEGORY_LABELS, key)) as ProgramCategory | undefined,
    status: known(params.status, (key) => Object.hasOwn(STATUS_LABELS, key)) as ProgramStatus | undefined,
    sort: known(params.sort, (key) => SORTS.has(key)),
  };
}

// Tiêu đề tab theo bộ lọc (vd. "Trại hè · Sắp diễn ra · Chương trình"): lịch sử trình duyệt và máy đọc màn hình
// phân biệt được các trang đã lọc. Canonical vẫn là /programs.
export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { category, status } = await readFilters(searchParams);
  const parts = [category && CATEGORY_LABELS[category], status && STATUS_LABELS[status]].filter(Boolean);
  return {
    alternates: { canonical: "/programs" },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      url: "/programs",
      images: [shareImageMeta("/images/programs/community/fansipan-doan-dong-co-card-2x1.jpg", "Đoàn Sunshine Center mặc áo vàng chụp ảnh chung trong chuyến leo Fansipan")!],
    },
    title: parts.length > 0 ? [...parts, "Chương trình"].join(" · ") : "Chương trình leo núi, trại hè, workshop",
    description:
      "Những hành trình trải nghiệm của Sunshine Center: leo núi Fansipan, Kinabalu, trại hè, workshop và Off chữa lành.",
  };
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { category, status, sort } = await readFilters(searchParams);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      {/* Khớp breadcrumb hiển thị (Trang chủ › Chương trình) như các trang /coaching, /mission. */}
      <JsonLd data={breadcrumbSchema([{ name: "Chương trình", path: "/programs" }])} />
      <ProgramsPage category={category} status={status} sort={sort} />
      <SiteFooter />
    </div>
  );
}
