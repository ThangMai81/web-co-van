import type { Metadata } from "next";
import ProgramDetailPage, { getProgram } from "@/components/programs/ProgramDetailPage";
import { getProgramCoverImage } from "@/lib/programImageOverrides";
import { metaDescription } from "@/lib/metaText";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const program = await getProgram(slug);
    if (!program) return { title: "Chương trình" };
    const description = metaDescription(program.description);
    const image = getProgramCoverImage(program);
    return {
      title: program.title,
      description,
      alternates: { canonical: `/programs/${slug}` },
      openGraph: {
        title: program.title,
        description,
        ...(image ? { images: [{ url: image }] } : {}),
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
  try {
    title = (await getProgram(slug))?.title ?? null;
  } catch {
    // Back-end đang khởi động: bỏ qua dữ liệu có cấu trúc, phần trang tự xử lý lỗi.
  }
  return (
    <>
      {title && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Chương trình", path: "/programs" },
            { name: title, path: `/programs/${slug}` },
          ])}
        />
      )}
      <ProgramDetailPage slug={slug} />
    </>
  );
}
