import type { Metadata } from "next";
import CourseDetailPage, { getCourseDetail } from "@/components/courses/CourseDetailPage";
import { getCourseDisplayImage } from "@/components/courses/courseThumbnails";
import { metaDescription } from "@/lib/metaText";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getCourseDetail(slug);
    if (!data) return { title: "Khóa học" };
    const { course, detail } = data;
    const description = metaDescription(
      course.description || course.slogan || detail?.descriptionBullets.join(" "),
    );
    const image = getCourseDisplayImage({ slug, title: course.title, thumbnail: detail?.thumbnail });
    return {
      title: course.title,
      description,
      openGraph: {
        title: course.title,
        description,
        ...(image ? { images: [{ url: image }] } : {}),
      },
    };
  } catch {
    return { title: "Khóa học" };
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CourseDetailPage slug={slug} />;
}
