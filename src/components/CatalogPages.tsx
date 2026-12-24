import type { Metadata } from "next";
import { connection } from "next/server";
import { CatalogSearchWatcher } from "./CatalogSearchWatcher";
import CoursesPage from "@/app/courses/CoursesPage";
import ProgramsPage from "@/app/programs/ProgramsPage";
import { CourseClosingCTA } from "@/components/courses/CourseClosingCTA";
import { CourseFAQ } from "@/components/courses/CourseFAQ";
import CoursesHeroCollage from "@/components/courses/CoursesHeroCollage";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { ProgramFAQ } from "@/components/programs/ProgramFAQ";
import { ProgramFlowTimeline } from "@/components/programs/ProgramFlowTimeline";
import { JsonLd } from "@/components/seo/JsonLd";
import { getStaticApiJson } from "@/lib/apiCache";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { coursesTitle, programsTitle } from "@/lib/catalogFilters";
import { editorialFont } from "@/lib/editorialFont";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";
import { siteUrl } from "@/lib/siteUrl";
import type { CourseListItem } from "@/types/course";
import type { Program } from "@/types/program";

/**
 * /programs và /courses dựng sẵn với đủ danh sách (menu tải trước được nên bấm là mở ngay); lọc và tìm làm ở trình duyệt.
 * Đã thử đưa URL có bộ lọc sang trang riêng bằng `rewrites`: bấm link đó khi Next chưa tải trước xong thì ~20% trang trắng.
 */
const CATALOG_REVALIDATE_SECONDS = 300;

function listOf<T>(json: unknown): T[] | null {
  return typeof json === "object" && json !== null && "data" in json && Array.isArray(json.data) ? (json.data as T[]) : null;
}

/** Back-end ngủ lúc build: không đóng băng trang "chưa tải được", mà để trang này dựng theo từng lượt như trước. */
async function staticList<T>(path: string): Promise<T[] | null> {
  const list = listOf<T>(await getStaticApiJson(path, CATALOG_REVALIDATE_SECONDS));
  if (!list) await connection();
  return list;
}

const itemListSchema = (path: string, items: { slug: string; title: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((item, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    url: `${siteUrl()}${path}/${item.slug}`,
    name: item.title,
  })),
});

export const programsMetadata: Metadata = {
  alternates: { canonical: "/programs" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/programs",
    images: [shareImageMeta("/images/programs/community/fansipan-doan-dong-co-card-2x1.jpg", "Đoàn Sunshine Center mặc áo vàng chụp ảnh chung trong chuyến leo Fansipan")!],
  },
  title: programsTitle({}),
  description:
    "Những hành trình trải nghiệm của Sunshine Center: leo núi Fansipan, Kinabalu, trại hè, workshop và Off chữa lành.",
};

export async function ProgramsCatalog() {
  const all = await staticList<Program>("/api/programs?");
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <CatalogSearchWatcher />
      {/* Khớp breadcrumb hiển thị (Trang chủ › Chương trình) như các trang /coaching, /mission. */}
      <JsonLd data={breadcrumbSchema([{ name: "Chương trình", path: "/programs" }])} />
      {all && <JsonLd data={itemListSchema("/programs", all)} />}
      <ProgramsPage all={all}>
        <ProgramFlowTimeline />
        <ProgramFAQ />
      </ProgramsPage>
      <SiteFooter />
    </div>
  );
}

export const coursesMetadata: Metadata = {
  alternates: { canonical: "/courses" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/courses",
    images: [shareImageMeta("/images/courses/hero-co-yen-viet-bang-16x10.jpg", "Coach Yến Lê giảng bài bên bảng Bánh xe cuộc đời")!],
  },
  title: coursesTitle({}),
  description:
    "Các khóa học của Sunshine Center giúp bạn hiểu mình, chữa lành và phát triển, đồng hành cùng bạn từng bước một.",
};

export async function CoursesCatalog() {
  const all = await staticList<CourseListItem>("/api/courses?");
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <CatalogSearchWatcher />
      {/* Khớp breadcrumb hiển thị (Trang chủ › Khóa học) như các trang /coaching, /mission. */}
      <JsonLd data={breadcrumbSchema([{ name: "Khóa học", path: "/courses" }])} />
      {all && <JsonLd data={itemListSchema("/courses", all)} />}
      <CoursesPage all={all} fontClassName={editorialFont.variable} collage={<CoursesHeroCollage />}>
        <CourseFAQ />
        <CourseClosingCTA />
      </CoursesPage>
      <SiteFooter />
    </div>
  );
}
