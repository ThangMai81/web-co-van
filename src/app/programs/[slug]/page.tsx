import type { Metadata } from "next";
import ProgramDetailPage, { getProgram } from "@/components/programs/ProgramDetailPage";
import { getProgramCoverImage } from "@/lib/programImageOverrides";
import { metaDescription } from "@/lib/metaText";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { programEventSchema } from "@/lib/programEventSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { CATEGORY_LABELS } from "@/lib/programLabels";
import { detailTitle, NOT_FOUND_METADATA } from "@/lib/pageTitle";
import { shareImageMeta } from "@/lib/shareImage";
import { programImageCaption } from "@/lib/programImageCaptions";
import { programVideoSchema } from "@/lib/programVideos";
import { siteUrl } from "@/lib/siteUrl";

// Dựng ở lượt xem đầu (selfWarmup gọi sẵn sau khi khởi động) rồi dùng lại, làm mới sau 5 phút. Để mảng rỗng: back-end lỗi
// lúc build không làm hỏng build.
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const program = await getProgram(slug);
    if (!program) return NOT_FOUND_METADATA;
    const description = metaDescription(program.description);
    const cover = getProgramCoverImage(program);
    const image = shareImageMeta(cover, programImageCaption(cover) ?? `Ảnh chương trình ${program.title}`);
    return {
      title: detailTitle(program.title),
      description,
      alternates: { canonical: `/programs/${slug}` },
      openGraph: {
        ...OPEN_GRAPH_BASE,
        url: `/programs/${slug}`,
        title: program.title,
        description,
        ...(image ? { images: [image] } : {}),
      },
    };
  } catch {
    // Back-end đang khởi động: dùng tiêu đề chung, phần trang sẽ tự thử lại.
    return { title: "Chương trình" };
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let title: string | null = null;
  let category: { name: string; path: string } | null = null;
  let eventData: ReturnType<typeof programEventSchema> = null;
  let videoData: ReturnType<typeof programVideoSchema> = null;
  try {
    const program = await getProgram(slug);
    title = program?.title ?? null;
    const categoryLabel = program ? CATEGORY_LABELS[program.category] : undefined;
    if (program && categoryLabel) {
      category = { name: categoryLabel, path: `/programs?category=${program.category}` };
    }
    if (program) {
      eventData = programEventSchema(program, getProgramCoverImage(program));
      videoData = programVideoSchema(program.slug, program.videoUrl, program.description, siteUrl());
    }
  } catch {
    // Back-end đang khởi động: bỏ qua dữ liệu có cấu trúc, phần trang tự xử lý lỗi.
  }
  return (
    <>
      {title && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Chương trình", path: "/programs" },
            ...(category ? [category] : []),
            { name: title, path: `/programs/${slug}` },
          ])}
        />
      )}
      {eventData && <JsonLd data={eventData} />}
      {videoData && <JsonLd data={videoData} />}
      <ProgramDetailPage slug={slug} />
    </>
  );
}
