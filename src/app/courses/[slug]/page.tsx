import type { Metadata } from "next";
import CourseDetailPage, { getCourseDetail } from "@/components/courses/CourseDetailPage";
import { getCourseDisplayImage } from "@/components/courses/courseThumbnails";
import { metaDescription } from "@/lib/metaText";
import { formatLabel } from "@/lib/formatLabel";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/lib/siteUrl";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { instructorProfileHref } from "@/lib/instructorAvatar";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImage, shareImageMeta } from "@/lib/shareImage";
import { detailTitle, NOT_FOUND_METADATA } from "@/lib/pageTitle";

// Mô tả khóa học trong dữ liệu thường rất ngắn (60–80 ký tự): thêm hình thức + lịch học để kết quả tìm kiếm đủ ý.
function courseMetaDescription(text: string | undefined, format?: string | null, schedule?: string | null) {
  const base = (text ?? "").replace(/\s+/g, " ").trim();
  if (base.length >= 110) return metaDescription(base);
  const label = formatLabel(format);
  const kind = label ? `Khóa học ${label.toLowerCase()}` : "Khóa học";
  const sentence = base ? `${base.replace(/[.!…\s]+$/, "")}. ` : "";
  const withSchedule = `${sentence}${kind}, ${schedule?.trim()} cùng Sunshine Center.`;
  // Lịch dài (nhiều buổi) thì bỏ, tránh bị cắt giữa chừng kiểu "Thứ 7 & Chủ…".
  return metaDescription(schedule?.trim() && withSchedule.length <= 160 ? withSchedule : `${sentence}${kind} cùng Sunshine Center.`);
}

// Hình thức + lịch học + người dạy (đúng như trên trang) cho Google; không ghi giá vì trang không hiển thị giá.
function courseInstance(format?: string | null, schedule?: string | null, instructorName?: string | null) {
  const label = formatLabel(format);
  const courseMode = label === "Trực tuyến" ? "Online" : label === "Trực tiếp" ? "Onsite" : null;
  if (!courseMode) return {};
  return {
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode,
      ...(schedule?.trim() ? { description: `Lịch học: ${schedule.trim()}` } : {}),
      ...(instructorName?.trim() ? { instructor: instructorSchema(instructorName.trim()) } : {}),
    },
  };
}

/** Người dạy hiện trên chip đầu trang; nếu đã có hồ sơ coach thì kèm link hồ sơ. */
function instructorSchema(name: string) {
  const href = instructorProfileHref(name);
  return { "@type": "Person", name, ...(href ? { url: `${siteUrl()}${href}` } : {}) };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await getCourseDetail(slug);
    if (!data) return NOT_FOUND_METADATA;
    const { course, detail } = data;
    const description = courseMetaDescription(
      course.description || course.slogan || detail?.descriptionBullets.join(" "),
      course.format,
      course.schedule,
    );
    // Phần lớn tên khóa đã mở đầu bằng "Khóa…": tránh alt lặp kiểu "Ảnh khóa học Khóa Học…".
    const titleStartsWithKhoa = /^kh(óa|oá)\s/.test(course.title.normalize("NFC").toLowerCase());
    const image = shareImageMeta(
      getCourseDisplayImage({ slug, title: course.title, thumbnail: detail?.thumbnail }),
      titleStartsWithKhoa ? `Ảnh ${course.title}` : `Ảnh khóa học ${course.title}`,
    );
    return {
      title: detailTitle(course.title),
      description,
      alternates: { canonical: `/courses/${slug}` },
      openGraph: {
        ...OPEN_GRAPH_BASE,
        url: `/courses/${slug}`,
        title: course.title,
        description,
        ...(image ? { images: [image] } : {}),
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
        ...courseInstance(course.format, course.schedule, detail?.instructor?.name),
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
