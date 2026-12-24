"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Chapter, Lesson } from "@/types/course";
import { contactHref, courseAskAbout } from "@/lib/contactHref";
import CurriculumAccordionItem from "./CurriculumAccordionItem";

function formatDate(dateStr?: string) {
  if (!dateStr) return "";
  // Cố định múi giờ Việt Nam: máy chủ (UTC) và trình duyệt phải ra cùng một chuỗi, tránh lỗi hydration.
  return new Date(dateStr).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Tên buổi nhập kiểu "BUỔI 1" → "Buổi 1" (không thành "Bài giảng 1: BUỔI 1"); tên có nội dung thì giữ nguyên. */
function lessonLabel(title: string, index: number) {
  const session = /^buổi\s*(\d+)$/i.exec(title.normalize("NFC").trim());
  return session ? `Buổi ${session[1]}` : `Bài giảng ${index + 1}: ${title}`;
}

// "Bây giờ" chỉ đọc ở trình duyệt (server trả null) → không lệch HTML lúc hydrate; đủ chính xác theo lần tải trang.
const noSubscribe = () => () => {};
let clientNow: number | undefined;
const readNow = () => (clientNow ??= Date.now()); // cố định trong lần tải trang: snapshot phải ổn định
const serverNow = () => null;

export default function CourseCurriculum({
  courseTitle,
  curriculum,
  totalDurationLabel,
}: {
  courseTitle: string;
  curriculum: Chapter[];
  totalDurationLabel?: string;
}) {
  const now = useSyncExternalStore(noSubscribe, readNow, serverNow);
  // Mọi buổi có ngày đều đã qua: mời khách hỏi lịch đợt tới thay vì dừng ở lịch cũ.
  const scheduledTimes = curriculum
    .flatMap((chapter) => chapter.lessons)
    .flatMap((lesson) => (lesson.scheduledAt ? [new Date(lesson.scheduledAt).getTime()] : []));
  const allSessionsPast = now !== null && scheduledTimes.length > 0 && scheduledTimes.every((time) => time < now);
  const totalLessons = curriculum.reduce((sum, c) => sum + c.lessons.length, 0);
  const onlineLessonCount = curriculum.reduce(
    (sum, chapter) =>
      sum + chapter.lessons.filter((lesson) => lesson.format === "online").length,
    0,
  );
  const offlineLessonCount = totalLessons - onlineLessonCount;
  // Tổng giờ nhập tay có khóa không khớp giờ từng buổi bên dưới (16 tiếng nhưng 2 buổi x 4 tiếng): khi lệch thì không hiện tổng.
  const lessonHours = curriculum
    .flatMap((chapter) => chapter.lessons)
    .reduce((sum, lesson) => sum + (lesson.durationHours ?? 0), 0);
  const labelledHours = Number.parseFloat(totalDurationLabel?.replace(",", ".") ?? "");
  const totalMatches = lessonHours === 0 || Number.isNaN(labelledHours) || labelledHours === lessonHours;
  const hasMixedFormats = onlineLessonCount > 0 && offlineLessonCount > 0;
  const [formatFilter, setFormatFilter] = useState<Lesson["format"] | "all">(
    "all",
  );
  const [openChapterIndices, setOpenChapterIndices] = useState<Set<number>>(
    () => new Set([0]),
  );
  const visibleChapters = curriculum.flatMap((chapter, chapterIndex) => {
    const lessons = chapter.lessons
      .map((lesson, lessonIndex) => ({ lesson, lessonIndex }))
      .filter(
        ({ lesson }) =>
          formatFilter === "all" || lesson.format === formatFilter,
      );
    return formatFilter === "all" || lessons.length > 0
      ? [{ chapter, chapterIndex, lessons }]
      : [];
  });
  const firstChapterIndex = visibleChapters[0]?.chapterIndex ?? null;
  const firstVisibleChapterIndexRef = useRef<number | null>(firstChapterIndex);
  // Chỉ trình nghe điều hướng (gắn một lần) đọc ref này: gán sau khi commit thay vì trong lúc render.
  useLayoutEffect(() => {
    firstVisibleChapterIndexRef.current = firstChapterIndex;
  }, [firstChapterIndex]);
  const visibleLessonCount = visibleChapters.reduce(
    (sum, chapter) => sum + chapter.lessons.length,
    0,
  );
  const pathname = usePathname();
  const [entryAnimationPending, setEntryAnimationPending] = useState(false);
  const entryAnimationPendingRef = useRef(false);
  const previousPathnameRef = useRef<string | null>(null);
  const courseRouteWasLeftRef = useRef(false);
  const entryAnimationFrameRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (pathname === null) return;

    if (entryAnimationFrameRef.current !== null) {
      window.cancelAnimationFrame(entryAnimationFrameRef.current);
      entryAnimationFrameRef.current = null;
    }

    const previousPathname = previousPathnameRef.current;
    const isCourseDetailPath = pathname.startsWith("/courses/");
    if (previousPathname?.startsWith("/courses/") && !isCourseDetailPath) {
      courseRouteWasLeftRef.current = true;
    }
    previousPathnameRef.current = pathname;
    const isNewCourseEntry = isCourseDetailPath && previousPathname !== pathname;
    if (isNewCourseEntry) {
      courseRouteWasLeftRef.current = false;
      setFormatFilter("all");
      setOpenChapterIndices(new Set([0]));
    }

    const scheduleEntryOpen = () => {
      if (typeof window.requestAnimationFrame !== "function") {
        entryAnimationPendingRef.current = false;
        setEntryAnimationPending(false);
        return;
      }

      entryAnimationFrameRef.current = window.requestAnimationFrame(() => {
        entryAnimationFrameRef.current = null;
        entryAnimationPendingRef.current = false;
        setEntryAnimationPending(false);
      });
    };

    if (!isCourseDetailPath) {
      entryAnimationPendingRef.current = false;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- layout effect cố ý: trạng thái mở chương đầu phải đúng trước khi vẽ (theo đường dẫn)
      setEntryAnimationPending(false);
      return;
    }

    if (!isNewCourseEntry) {
      // Strict Mode may replay this effect after its first scheduled frame was cancelled.
      if (entryAnimationPendingRef.current) scheduleEntryOpen();
      return () => {
        if (entryAnimationFrameRef.current !== null) {
          window.cancelAnimationFrame(entryAnimationFrameRef.current);
          entryAnimationFrameRef.current = null;
        }
      };
    }

    let reducedMotion = true;
    try {
      reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
    } catch {
      reducedMotion = true;
    }

    if (reducedMotion || typeof window.requestAnimationFrame !== "function") {
      entryAnimationPendingRef.current = false;
      setEntryAnimationPending(false);
      return;
    }

    entryAnimationPendingRef.current = true;
    setEntryAnimationPending(true);
    scheduleEntryOpen();

    return () => {
      if (entryAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(entryAnimationFrameRef.current);
        entryAnimationFrameRef.current = null;
      }
    };
  }, [pathname]);

  useEffect(() => {
    const replaySamePathEntry = () => {
      const currentPathname = window.location.pathname;
      if (
        !currentPathname.startsWith("/courses/") ||
        currentPathname !== previousPathnameRef.current
      ) {
        return;
      }

      if (entryAnimationPendingRef.current) return;

      const firstVisibleChapterIndex = firstVisibleChapterIndexRef.current;
      if (firstVisibleChapterIndex !== null) {
        setOpenChapterIndices((current) =>
          current.has(firstVisibleChapterIndex)
            ? current
            : new Set(current).add(firstVisibleChapterIndex),
        );
      }

      let reducedMotion = true;
      try {
        reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
      } catch {
        reducedMotion = true;
      }

      if (reducedMotion || typeof window.requestAnimationFrame !== "function") return;

      entryAnimationPendingRef.current = true;
      setEntryAnimationPending(true);
      try {
        entryAnimationFrameRef.current = window.requestAnimationFrame(() => {
          entryAnimationFrameRef.current = null;
          entryAnimationPendingRef.current = false;
          setEntryAnimationPending(false);
        });
      } catch {
        entryAnimationFrameRef.current = null;
        entryAnimationPendingRef.current = false;
        setEntryAnimationPending(false);
      }
    };

    type NavigationEntryChange = Event & {
      from?: { url?: string } | null;
    };
    const navigation = (window as Window & { navigation?: EventTarget }).navigation;
    let pagehideUrl: URL | null = null;

    const handleCurrentEntryChange = (event: Event) => {
      const change = event as NavigationEntryChange;
      const fromUrl = change.from?.url;
      if (!fromUrl) return;

      const from = new URL(fromUrl);
      const current = new URL(window.location.href);
      const fromIsCourseRoute = from.pathname.startsWith("/courses/");
      const currentIsCourseRoute = current.pathname.startsWith("/courses/");
      if (fromIsCourseRoute && !currentIsCourseRoute) {
        courseRouteWasLeftRef.current = true;
      }

      if (!currentIsCourseRoute || current.pathname !== previousPathnameRef.current) {
        return;
      }

      const returnedFromAnotherPath = from.pathname !== current.pathname;
      // A same-URL traversal only replays after this mounted route observed a real exit.
      if (courseRouteWasLeftRef.current && returnedFromAnotherPath) {
        courseRouteWasLeftRef.current = false;
        replaySamePathEntry();
      }
    };

    const handlePageHide = (event: PageTransitionEvent) => {
      if (event.persisted) pagehideUrl = new URL(window.location.href);
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;

      const current = new URL(window.location.href);
      const hiddenAt = pagehideUrl;
      pagehideUrl = null;
      if (
        !current.pathname.startsWith("/courses/") ||
        current.pathname !== previousPathnameRef.current ||
        (hiddenAt !== null && hiddenAt.pathname !== current.pathname)
      ) {
        return;
      }

      courseRouteWasLeftRef.current = false;
      replaySamePathEntry();
    };

    navigation?.addEventListener("currententrychange", handleCurrentEntryChange);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);
    return () => {
      navigation?.removeEventListener("currententrychange", handleCurrentEntryChange);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-[1.5rem] bg-blue px-6 py-5 text-white">
        <h2 className="font-editorial text-2xl font-bold md:text-3xl">Nội dung chương trình</h2>
        <span className="rounded-full bg-yellow/15 px-3 py-1 text-sm font-semibold text-yellow">
          {visibleChapters.length} Chương • {visibleLessonCount} Bài giảng
          {formatFilter === "all" && totalDurationLabel && totalMatches
            ? ` • ${totalDurationLabel}`
            : ""}
        </span>
      </div>

      {hasMixedFormats && (
        <div className="flex flex-wrap items-center gap-3 border-x border-blue/15 bg-white px-5 py-3">
          <span className="text-sm font-bold text-blue">Hình thức</span>
          <div
            role="group"
            aria-label="Lọc bài giảng theo hình thức"
            className="flex flex-wrap gap-2"
          >
            {[
              { value: "all" as const, label: "Tất cả", count: totalLessons },
              {
                value: "online" as const,
                label: "Trực tuyến",
                count: onlineLessonCount,
              },
              {
                value: "offline" as const,
                label: "Trực tiếp",
                count: offlineLessonCount,
              },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={formatFilter === option.value}
                onClick={() => setFormatFilter(option.value)}
                className={`min-h-10 rounded-full border px-4 py-2 text-sm font-bold transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 ${formatFilter === option.value ? "border-blue bg-blue text-white" : "border-blue/20 bg-white text-blue hover:border-yellow hover:bg-yellow/10"}`}
              >
                {option.label} ({option.count})
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="divide-y divide-blue/10 overflow-hidden rounded-b-[1.5rem] border border-blue/15 bg-white">
        {visibleChapters.map(({ chapter, chapterIndex, lessons }, idx) => {
          const headingId = `curriculum-chapter-${chapterIndex}`;
          const regionId = `curriculum-panel-${chapterIndex}`;
          return (
            <CurriculumAccordionItem
              key={chapterIndex}
              headingId={headingId}
              regionId={regionId}
              isOpen={openChapterIndices.has(chapterIndex)}
              isEntryPending={idx === 0 && entryAnimationPending}
              onToggle={() =>
                setOpenChapterIndices((current) => {
                  const next = new Set(current);
                  if (current.has(chapterIndex)) next.delete(chapterIndex);
                  else next.add(chapterIndex);
                  return next;
                })
              }
              summary={
                <span>
                  Chương {chapterIndex + 1}: {chapter.title}
                  {/* Không có khoảng trắng giữa hai span: máy đọc màn hình đọc dính "…CHIẾN2 bài giảng". */}
                  <span className="sr-only">, </span>
                  <span className="ml-2 whitespace-nowrap text-xs font-medium text-blue/70">
                    {lessons.length} bài giảng
                  </span>
                </span>
              }
            >
              <div className="divide-y divide-blue/10">
                {chapter.lessons.length === 0 ? (
                  <p className="px-5 py-3 text-sm font-medium text-blue/70">
                    Chương này chưa có bài giảng.
                  </p>
                ) : (
                  lessons.map(({ lesson, lessonIndex }) => (
                    <div
                      key={lessonIndex}
                      className="flex flex-wrap items-center gap-3 px-5 py-3"
                    >
                      <span className="font-bold text-blue">
                        {lessonLabel(lesson.title, lessonIndex)}
                      </span>
                      <span className="rounded-full bg-blue px-2 py-0.5 text-xs font-bold text-white">
                        {lesson.format === "online" ? "Trực tuyến" : "Trực tiếp"}
                      </span>
                      {lesson.scheduledAt && (
                        <span className="text-sm font-medium text-blue/70">
                          {/* Ngày của đợt học đã qua: ghi rõ để không bị đọc như lịch sắp tới. */}
                          {now !== null && new Date(lesson.scheduledAt).getTime() < now ? "Khóa trước: " : ""}
                          {formatDate(lesson.scheduledAt)}
                          {lesson.durationHours
                            ? ` - ${lesson.durationHours} tiếng`
                            : ""}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CurriculumAccordionItem>
          );
        })}
        {allSessionsPast && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-yellow/10 px-5 py-3 text-sm font-medium text-blue">
            Các buổi trên thuộc đợt học trước.
            <Link
              href={contactHref({ askAbout: `lịch đợt tới của ${courseAskAbout(courseTitle) ?? "khóa học"}` })}
              className="inline-flex min-h-11 items-center font-bold underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-blue"
            >
              Hỏi lịch đợt tới
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
