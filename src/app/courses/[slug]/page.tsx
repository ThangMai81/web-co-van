import type { Metadata } from "next";
import CourseDetailPage, { getCourseDetail } from "@/components/courses/CourseDetailPage";
import { getCourseDisplayImage } from "@/components/courses/courseThumbnails";
import { metaDescription } from "@/lib/metaText";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/siteUrl";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImage } from "@/lib/shareImage";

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
    const image = shareImage(getCourseDisplayImage({ slug, title: course.title, thumbnail: detail?.thumbnail }));
    return {
      title: course.title,
      description,
      alternates: { canonical: `/courses/${slug}` },
      openGraph: {
        ...OPEN_GRAPH_BASE,
        url: `/courses/${slug}`,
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
  let schema: Record<string, unknown> | null = null;
  let crumbs: Record<string, unknown> | null = null;
  try {
    const data = await getCourseDetail(slug);
    if (data) {
      const { course, detail } = data;
      const image = shareImage(getCourseDisplayImage({ slug, title: course.title, thumbnail: detail?.thumbnail }));
      schema = {
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description: metaDescription(course.description || course.slogan, 300) ?? course.title,
        url: `${siteUrl()}/courses/${slug}`,
        inLanguage: "vi",
        ...(image ? { image: image.startsWith("/") ? `${siteUrl()}${image}` : image } : {}),
        provider: { "@type": "EducationalOrganization", "@id": `${siteUrl()}/#organization`, name: "Sunshine Center", url: siteUrl() },
      };
      crumbs = breadcrumbSchema([
        { name: "Khóa học", path: "/courses" },
        { name: course.title, path: `/courses/${slug}` },
      ]);
    }
  } catch {
    // Không có dữ liệu có cấu trúc khi back-end đang khởi động; phần trang tự xử lý lỗi.
  }
  return (
    <>
      {schema && <JsonLd data={schema} />}
      {crumbs && <JsonLd data={crumbs} />}
      <CourseDetailPage slug={slug} />
    </>
  );
}
