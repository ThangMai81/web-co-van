import type { Metadata } from "next";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import ProgramsPage from "./ProgramsPage";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/programLabels";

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

export const metadata: Metadata = {
  alternates: { canonical: "/programs" },
  title: "Chương trình",
  description:
    "Những hành trình trải nghiệm của Sunshine Center: leo núi Fansipan, Kinabalu, trại hè, workshop và Off chữa lành.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; status?: string | string[]; sort?: string | string[] }>;
}) {
  const params = await searchParams;
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <ProgramsPage
        category={known(params.category, (key) => Object.hasOwn(CATEGORY_LABELS, key))}
        status={known(params.status, (key) => Object.hasOwn(STATUS_LABELS, key))}
        sort={known(params.sort, (key) => SORTS.has(key))}
      />
      <SiteFooter />
    </div>
  );
}
