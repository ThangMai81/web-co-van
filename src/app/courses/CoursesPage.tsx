import Link from "next/link";
import { siteUrl } from "@/lib/siteUrl";
import { contactHref } from "@/lib/contactHref";
import { JsonLd } from "@/components/seo/JsonLd";
import CourseGrid from "@/components/courses/CourseGrid";
import { CourseFAQ } from "@/components/courses/CourseFAQ";
import { CourseGuide } from "@/components/courses/CourseGuide";
import { CourseClosingCTA } from "@/components/courses/CourseClosingCTA";
import CourseFilterBar from "@/components/courses/CourseFilterBar";
import CatalogListUnavailable from "@/components/ui/CatalogListUnavailable";
import HeroSection from "@/components/ui/HeroSection";
import CoursesHeroCollage from "@/components/courses/CoursesHeroCollage";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { HeroLineMaskReveal } from "@/components/ui/HeroLineMaskReveal";
import heroMotionStyles from "@/components/ui/HeroSection.module.css";
import type { CourseListItem } from "@/types/course";
import { getCachedApiJson } from "@/lib/apiCache";
import { searchCourses } from "@/lib/courseSearch";
import { editorialFont } from "@/lib/editorialFont";

type CatalogListResult<T> =
  | { kind: "loaded"; items: T[] }
  | { kind: "unavailable" };

async function getCourses(
  category?: string,
  sort?: string,
  search?: string,
): Promise<CatalogListResult<CourseListItem>> {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (sort) query.set("sort", sort);

  try {
    const json: unknown = await getCachedApiJson(
      `/api/courses?${query.toString()}`,
    );
    if (
      typeof json !== "object" ||
      json === null ||
      !("data" in json) ||
      !Array.isArray(json.data)
    ) {
      return { kind: "unavailable" };
    }

    const items = json.data as CourseListItem[];
    return { kind: "loaded", items: search ? searchCourses(items, search) : items };
  } catch {
    return { kind: "unavailable" };
  }
}

export default async function CoursesPage({
  category,
  sort,
  search,
}: {
  category?: string;
  sort?: string;
  search?: string;
}) {
  const result = await getCourses(category, sort, search);
  const isLoaded = result.kind === "loaded";
  const courses = isLoaded ? result.items : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${siteUrl()}/courses/${c.slug}`,
      name: c.title,
    })),
  };

  return (
    <main className={`${editorialFont.variable} min-h-svh bg-white`}>
      {isLoaded && <JsonLd data={jsonLd} />}

      {/* === VÙNG 1: GIỚI THIỆU === */}
      <HeroSection
        leadingContent={
          <Breadcrumb
            className={heroMotionStyles.coursesBreadcrumb}
            variant="light"
            items={[{ label: "Trang chủ", href: "/" }, { label: "Khóa học" }]}
          />
        }
        aside={<CoursesHeroCollage />}
      >
        <div
          className={[
            heroMotionStyles.coursesKicker,
            "mb-4 flex items-center gap-3 font-mono text-sm font-bold uppercase tracking-widest text-yellow",
          ].join(" ")}
        >
          <span className="block h-px w-6 bg-yellow" />
          Khóa học
        </div>
        <HeroLineMaskReveal>
          <h1 className="max-w-[20ch] font-display text-[min(2.25rem,11vw)]/[1.11] font-bold text-white sm:text-5xl">
            {/* &nbsp; giữ liền "cùng bạn" và "từng bước một" khi xuống dòng. */}
            Đồng hành cùng&nbsp;bạn, từng&nbsp;bước&nbsp;một
          </h1>
        </HeroLineMaskReveal>
        <p
          className={[
            heroMotionStyles.coursesDescription,
            "mt-4 max-w-[60ch] text-white/80",
          ].join(" ")}
        >
          Mỗi khóa học được thiết kế riêng cho một hành trình khác nhau — chọn
          điều phù hợp với bạn hoặc con bạn ngay bây giờ.
        </p>

        {isLoaded && (
          <div
            className={[
              heroMotionStyles.coursesCount,
              "mb-6 mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 sm:flex sm:gap-8 lg:mb-0",
            ].join(" ")}
          >
            {[
              { value: courses.length, label: "Khóa học" },
              {
                value: new Set(courses.map((c) => c.category).filter(Boolean)).size,
                label: "Chủ đề",
              },
              {
                value: courses.filter((c) => /online|trực tuyến/i.test(c.format)).length,
                label: "Học trực tuyến",
              },
            ]
              .filter((stat) => stat.value > 0)
              .map((stat, i) => (
                <div key={stat.label} className={i > 0 ? "border-l border-white/15 pl-4 sm:pl-8" : ""}>
                  <div className="font-display text-3xl font-extrabold text-yellow">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-[12px] font-semibold uppercase leading-snug tracking-wide text-white/60 sm:text-xs">
                    {stat.label}
                  </div>
                </div>
              ))}
          </div>
        )}
      </HeroSection>

      {/* Bọc bộ lọc + danh sách: thanh lọc chỉ dính trong phạm vi danh sách, không đè lên phần gợi ý và chân trang */}
      <div className="relative">
      {/* === VÙNG 2: BỘ LỌC ===
          Chỉ dính khi màn hình đủ rộng VÀ đủ cao: trên điện thoại thanh lọc 3 hàng cao ~267px, cộng header
          che ~42% màn hình suốt lúc cuộn danh sách (điện thoại xoay ngang còn tệ hơn). */}
      <nav
        aria-label="Lọc khóa học"
        className="[@media(min-width:48rem)_and_(min-height:37.5rem)]:sticky top-[73px] z-30 border-b border-blue/10 bg-white/95 py-4 shadow-sm shadow-blue/5 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-[var(--page-w)] px-6">
          <CourseFilterBar
            activeCategory={category}
            activeSort={sort}
            activeSearch={search}
            // Danh sách đang tải được mà chưa khóa nào có đánh giá → ẩn "Đánh giá cao nhất" (không đổi thứ tự gì).
            // Đang mở sẵn ?sort=rating-desc thì vẫn hiện để người dùng thấy và đổi lại được.
            allowRatingSort={!isLoaded || sort === "rating-desc" || courses.some((c) => c.ratingCount > 0)}
          />
        </div>
      </nav>

      {/* === VÙNG 3: DANH SÁCH === */}
      <section
        id="danh-sach-khoa-hoc"
        aria-labelledby="danh-sach-khoa-hoc-heading"
        className="scroll-mt-40 bg-blue/[0.025] py-10 md:py-14"
      >
        <div className="mx-auto max-w-[var(--page-w)] px-6">
          {/* Tiêu đề ẩn cho máy đọc màn hình: thẻ khóa học (h3) nằm dưới một h2, không nhảy cóc cấp. */}
          <h2 id="danh-sach-khoa-hoc-heading" className="sr-only">Danh sách khóa học</h2>
          {/* Tìm/lọc giữ con trỏ ở ô tìm hoặc nút lọc: báo số kết quả cho máy đọc màn hình (vùng luôn có sẵn để đọc khi chữ đổi). */}
          <p role="status" className="sr-only">
            {isLoaded && (search || category)
              ? courses.length === 0
                ? search ? `Không tìm thấy khóa học nào khớp với “${search}”.` : "Không có khóa học phù hợp."
                : `${courses.length} khóa học${search ? ` khớp với “${search}”` : ""}.`
              : ""}
          </p>
          {!isLoaded ? (
            <CatalogListUnavailable />
          ) : courses.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-blue/10 bg-white p-8 text-center shadow-sm">
              <p className="break-words font-medium text-blue">
                {search
                  ? <>Không tìm thấy khóa học nào khớp với “{search}”.</>
                  : "Không tìm thấy khóa học phù hợp."}
              </p>
              <p className="mt-2 text-sm text-blue/70">
                Bạn thử từ khóa ngắn hơn, xem tất cả khóa học, hoặc kể cho chúng tôi điều bạn cần để được gợi ý.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/courses#danh-sach-khoa-hoc"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-blue px-6 py-3 text-sm font-semibold text-white hover:bg-blue/90"
                >
                  Xem tất cả khóa học
                </Link>
                <Link
                  href={contactHref({ askAbout: search ? `khóa học về “${search}”` : "khóa học phù hợp" })}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-blue/20 px-6 py-3 text-sm font-semibold text-blue hover:bg-blue/5"
                >
                  Nhờ tư vấn chọn khóa
                </Link>
              </div>
            </div>
          ) : (
            <CourseGrid items={courses} />
          )}
        </div>
      </section>

      </div>

      {/* === VÙNG 4: GỢI Ý CHỌN KHÓA HỌC === */}
      <CourseGuide activeCategory={category} />
      <CourseFAQ />
      <CourseClosingCTA />
    </main>
  );
}
