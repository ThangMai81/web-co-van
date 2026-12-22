import { notFound, permanentRedirect } from "next/navigation";
import CourseHeader from "./CourseHeader";
import CourseMedia from "./CourseMedia";
import CourseGallery from "./CourseGallery";
import CourseIntroVideo from "./CourseIntroVideo";
import { getCourseGallery } from "./courseGalleryData";
import CourseSidebar from "./CourseSidebar";
import CourseDescription from "./CourseDescription";
import CourseCurriculum from "./CourseCurriculum";
import CourseReviews from "./CourseReviews";
import RelatedCourses from "./RelatedCourses";
import { CourseClosingCTA } from "./CourseClosingCTA";
import type { CourseDetailResponse, CourseListItem, RelatedCourse } from "@/types/course";
import { getCachedApiJson } from "@/lib/apiCache";
import { fetchDetailRouteData } from "@/lib/detailRouteFetch";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { ReadingProgress } from "@/components/navigation/ReadingProgress";
import { DetailSectionNav } from "@/components/navigation/DetailSectionNav";
import { DetailRouteScrollReset } from "@/components/navigation/DetailRouteScrollReset";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import CourseCategoryIcon from "./CourseCategoryIcon";
import { getCourseDisplayImage } from "./courseThumbnails";
import {
  DetailHeroBackdrop,
  DetailHeroCurve,
  DetailHeroFrame,
  RotatingSeal,
} from "@/components/detail/DetailHero";
import { editorialFont } from "@/lib/editorialFont";
import { formatLabel } from "@/lib/formatLabel";
import { spellOutCourseTerms } from "@/lib/courseTerms";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || typeof value === "string";
}

function isOptionalNumber(value: unknown): boolean {
  return value === undefined || isFiniteNumber(value);
}

function hasOptionalStringFields(
  value: unknown,
  fields: string[],
): boolean {
  return (
    value === undefined ||
    value === null ||
    (isRecord(value) && fields.every((field) => isOptionalString(value[field])))
  );
}

function isLesson(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    (value.format === "online" || value.format === "offline") &&
    isOptionalString(value.scheduledAt) &&
    isOptionalNumber(value.durationHours)
  );
}

function isChapter(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    Array.isArray(value.lessons) &&
    value.lessons.every(isLesson)
  );
}

function isReview(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    isRecord(value.user) &&
    typeof value.user.name === "string" &&
    isOptionalString(value.user.avatarUrl) &&
    isFiniteNumber(value.rating) &&
    typeof value.createdAt === "string" &&
    isOptionalString(value.comment)
  );
}

function isRatingBreakdownItem(value: unknown): boolean {
  return (
    isRecord(value) &&
    isFiniteNumber(value.star) &&
    isFiniteNumber(value.count)
  );
}

function isRelatedCourse(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    typeof value.title === "string" &&
    typeof value.slug === "string" &&
    typeof value.format === "string" &&
    isOptionalString(value.thumbnail) &&
    isFiniteNumber(value.ratingAverage) &&
    isFiniteNumber(value.ratingCount) &&
    hasOptionalStringFields(value.instructor, ["name"])
  );
}

function isCourseDetailResponseData(
  value: unknown,
): value is CourseDetailResponse {
  if (!isRecord(value) || !isRecord(value.course)) return false;

  const course = value.course;
  const detail = value.detail;
  const validDetail =
    detail === null ||
    (isRecord(detail) &&
      isFiniteNumber(detail.ratingAverage) &&
      isFiniteNumber(detail.ratingCount) &&
      isOptionalString(detail.thumbnail) &&
      isOptionalString(detail.videoUrl) &&
      isOptionalString(detail.durationLabel) &&
      isOptionalString(detail.totalDurationLabel) &&
      hasOptionalStringFields(detail.instructor, ["name", "title", "avatar"]) &&
      isStringArray(detail.descriptionBullets) &&
      isStringArray(detail.benefits) &&
      Array.isArray(detail.curriculum) &&
      detail.curriculum.every(isChapter));

  return (
    typeof course._id === "string" &&
    typeof course.title === "string" &&
    typeof course.slug === "string" &&
    typeof course.format === "string" &&
    isStringArray(course.highlights) &&
    isOptionalString(course.description) &&
    isOptionalString(course.schedule) &&
    isOptionalString(course.targetAudience) &&
    isOptionalString(course.slogan) &&
    hasOptionalStringFields(course.contact, ["name", "phone", "fanpage"]) &&
    validDetail &&
    Array.isArray(value.reviews) &&
    value.reviews.every(isReview) &&
    Array.isArray(value.ratingBreakdown) &&
    value.ratingBreakdown.every(isRatingBreakdownItem) &&
    Array.isArray(value.relatedCourses) &&
    value.relatedCourses.every(isRelatedCourse)
  );
}

export async function getCourseDetail(
  slug: string,
): Promise<CourseDetailResponse | null> {
  const data = await fetchDetailRouteData(
    (process.env.NEXT_PUBLIC_API_URL ?? "") + "/api/courses/" + slug,
    isCourseDetailResponseData,
  );
  if (!data?.course.description) return data;
  const { course, detail } = data;
  // Tạo bản mới, không sửa đối tượng đang nằm trong bộ nhớ đệm. Gạch đầu dòng sửa cùng cách với mô tả
  // để CourseDescription vẫn nhận ra và bỏ câu trùng.
  return {
    ...data,
    course: { ...course, description: spellOutCourseTerms(course.description ?? "") },
    detail: detail && { ...detail, descriptionBullets: detail.descriptionBullets.map(spellOutCourseTerms) },
  };
}

/**
 * Back-end chỉ trả khóa cùng chủ đề (1 khóa, khóa Trẻ em không có khóa nào): bổ sung các khóa còn lại cho đủ 3,
 * khóa cùng chủ đề đứng trước. Không lấy được danh sách thì dùng đúng phần back-end trả.
 */
async function getOtherCourses(slug: string, related: RelatedCourse[]): Promise<RelatedCourse[]> {
  try {
    // Cùng đường dẫn với trang /courses khi không lọc, để dùng chung bộ nhớ đệm.
    const json = (await getCachedApiJson("/api/courses?")) as { data?: CourseListItem[] };
    if (!Array.isArray(json?.data)) return related;
    const sameTopic = new Set(related.map((item) => item.slug));
    const others = json.data.filter((item) => item.slug !== slug);
    return [
      ...others.filter((item) => sameTopic.has(item.slug)),
      ...others.filter((item) => !sameTopic.has(item.slug)),
    ].slice(0, 3);
  } catch {
    return related;
  }
}

/** Khóa có lời kể của chính học viên khóa đó (trang chủ, khối "Từ những người đã đi cùng") thì dẫn thẳng tới. */
const STORY_LINKS: Record<string, { href: string; label: string }> = {
  "khoa-hoc-khai-phong-ban-than": { href: "/#voices", label: "Đọc hai câu chuyện của học viên khóa này" },
};
const DEFAULT_STORY_LINK = { href: "/stories#cau-chuyen", label: "Đọc câu chuyện của học viên Sunshine" };

export default async function CourseDetailPage({ slug }: { slug: string }) {
  const data = await getCourseDetail(slug);
  if (!data) notFound();
  // Back-end tìm slug không phân biệt hoa/thường: đưa /courses/KHOA-… về đúng URL chuẩn (tránh trang trùng).
  if (data.course.slug !== slug) permanentRedirect(`/courses/${encodeURIComponent(data.course.slug)}`);

  const { course, detail, reviews, ratingBreakdown } = data;
  const otherCourses = await getOtherCourses(course.slug, data.relatedCourses);
  const hasOverview = Boolean(
    course.description?.trim() ||
      detail?.descriptionBullets.some((line) => line.trim()) ||
      course.highlights.some((item) => item.trim()) ||
      detail?.benefits.some((item) => item.trim()),
  );
  const hasCurriculum = Boolean(detail && detail.curriculum.length > 0);
  const gallery = getCourseGallery(slug, course.title);
  const showVideo = Boolean(
    detail && (detail.videoUrl?.trim() || /y[eế]n/i.test(detail.instructor?.name ?? "")),
  );
  const hasLearningContent =
    hasOverview || hasCurriculum || showVideo || gallery.length > 0;
  const sectionItems = [
    ...(hasOverview ? [{ id: "course-overview", label: "Mô tả" }] : []),
    ...(hasCurriculum
      ? [{ id: "course-curriculum", label: "Nội dung chương trình" }]
      : []),
    ...(showVideo ? [{ id: "course-video", label: "Video" }] : []),
    ...(gallery.length > 0 ? [{ id: "course-gallery", label: "Hình ảnh" }] : []),
    { id: "course-reviews", label: "Đánh giá" },
    ...(otherCourses.length > 0
      ? [{ id: "related-courses", label: "Khóa học khác" }]
      : []),
  ];

  // Poster riêng của khóa học (đã duyệt) thay cho ảnh chuyến Kinabalu dùng làm ảnh dự phòng trước đây.
  const heroImage = detail
    ? getCourseDisplayImage({ slug, title: course.title, thumbnail: detail.thumbnail })
    : null;

  return (
    <div className={`${editorialFont.variable} min-h-svh bg-cream`}>
      <DetailRouteScrollReset />
      <SiteHeader />
      <ReadingProgress />
      <main className="route-detail-enter">
        {/* Nền xanh đậm ngay trên section (trùng màu lớp nền DetailHeroBackdrop, nằm dưới lớp đó nên không đổi giao diện):
            công cụ kiểm tra (axe/Lighthouse) đọc đúng nền sau chữ trắng thay vì nền kem của trang, và là nền dự phòng. */}
        <section className="relative isolate overflow-hidden bg-[#0f2142] text-white">
          <DetailHeroBackdrop image={heroImage} />
          <div className="mx-auto max-w-[var(--page-w)] px-6 pb-20 pt-[88px] md:pb-24 md:pt-[128px] lg:pt-[96px]">
            <Breadcrumb
              variant="light"
              items={[
                { label: "Khóa học", href: "/courses" },
                { label: course.title },
              ]}
            />
            <div
              className={`mt-8 grid gap-12 ${detail ? "lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14" : "max-w-3xl"}`}
            >
              <div className="min-w-0">
                <CourseHeader course={course} detail={detail} />
                {detail && (
                  <CourseSidebar
                    detail={detail}
                    contactPhone={course.contact?.phone}
                    contactName={course.contact?.name}
                    courseTitle={course.title}
                  />
                )}
              </div>
              {detail && (
                <DetailHeroFrame className="mr-3 sm:mr-5">
                  <CourseMedia detail={detail} title={course.title} slug={slug} />
                  <RotatingSeal
                    text={`Khóa học • ${formatLabel(course.format) || "Sunshine Center"}`}
                    icon={<CourseCategoryIcon category={detail.category ?? "coach"} size={22} />}
                    className="-bottom-8 -left-5 sm:-bottom-10 sm:-left-10"
                  />
                </DetailHeroFrame>
              )}
            </div>
          </div>
          <DetailHeroCurve tone={hasLearningContent ? "cream" : "blue"} />
        </section>

        {hasLearningContent && (
          <section className="bg-cream">
            <div className="mx-auto max-w-[var(--page-w)] px-6 pb-16">
              <DetailSectionNav
                items={sectionItems}
                label="Điều hướng nội dung khóa học"
              />

              <div className="mx-auto mt-8 max-w-4xl space-y-8">
                {hasOverview && (
                  <div
                    id="course-overview"
                    className="scroll-mt-40"
                  >
                    <CourseDescription course={course} detail={detail} />
                  </div>
                )}
                {hasCurriculum && detail && (
                  <div
                    id="course-curriculum"
                    className="scroll-mt-40"
                  >
                    <CourseCurriculum
                      courseTitle={course.title}
                      curriculum={detail.curriculum}
                      totalDurationLabel={detail.totalDurationLabel}
                    />
                  </div>
                )}
                {showVideo && detail && (
                  <div id="course-video" className="scroll-mt-40">
                    <CourseIntroVideo
                      videoUrl={detail.videoUrl}
                      instructorName={detail.instructor?.name}
                      courseTitle={course.title}
                    />
                  </div>
                )}
                {gallery.length > 0 && (
                  <div id="course-gallery" className="scroll-mt-40">
                    <CourseGallery title={course.title} items={gallery} />
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="relative isolate overflow-hidden bg-blue">
          <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-10 -z-10 h-[26rem] w-[26rem] rounded-full bg-yellow/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(90deg,#000,transparent_60%)]" />
          <div className="mx-auto max-w-[var(--page-w)] px-6 py-14 md:py-20">
            {!hasLearningContent && (
              <div className="rounded-xl bg-white px-4">
                <DetailSectionNav
                  items={sectionItems}
                  label="Điều hướng nội dung khóa học"
                />
              </div>
            )}

            <div
              className={`mx-auto max-w-4xl space-y-8 ${
                hasLearningContent ? "" : "mt-8"
              }`}
            >
              <div
                id="course-reviews"
                className="scroll-mt-40 rounded-[1.75rem] bg-white p-6 shadow-2xl shadow-black/20 sm:p-8"
              >
                <CourseReviews
                  courseId={course._id}
                  ratingAverage={detail?.ratingAverage ?? 0}
                  ratingCount={detail?.ratingCount ?? 0}
                  breakdown={ratingBreakdown}
                  reviews={reviews}
                  storyLink={STORY_LINKS[course.slug] ?? DEFAULT_STORY_LINK}
                />
              </div>

              {otherCourses.length > 0 && (
                <div
                  id="related-courses"
                  className="scroll-mt-40 rounded-[1.75rem] bg-white p-6 shadow-2xl shadow-black/20 sm:p-8"
                >
                  <RelatedCourses courses={otherCourses} />
                </div>
              )}
            </div>
          </div>
        </section>
        <CourseClosingCTA courseTitle={course.title} />
      </main>
      <SiteFooter />
    </div>
  );
}
