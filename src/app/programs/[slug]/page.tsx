import type { Metadata } from "next";
import ProgramDetailPage, { getProgram } from "@/components/programs/ProgramDetailPage";
import { getProgramCoverImage } from "@/lib/programImageOverrides";
import { metaDescription } from "@/lib/metaText";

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
  return <ProgramDetailPage slug={slug} />;
}
