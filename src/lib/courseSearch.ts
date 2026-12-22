import type { CourseListItem } from "@/types/course";
import { COURSE_CATEGORY_LABELS } from "./courseLabels";
import { formatLabel } from "./formatLabel";

/** "Khai Vấn – Thứ 4" → ["khai", "van", "thu", "4"]: bỏ dấu, viết thường, tách từ. */
function words(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Tìm trên mọi chữ khách thấy ở thẻ khóa học (tên, chủ đề, hình thức, giảng viên, lịch học), không cần gõ dấu.
 * Back-end chỉ tìm trong tên nên "trẻ em", "yến", "thứ 4" ra 0 kết quả.
 * Mỗi từ khách gõ phải là phần đầu của một từ trên thẻ ("coa" → "Coach").
 */
export function searchCourses(courses: CourseListItem[], search: string): CourseListItem[] {
  const wanted = words(search);
  if (wanted.length === 0) return [];
  return courses.filter((course) => {
    const onCard = words(
      [
        "khóa học",
        course.title,
        course.category ? (COURSE_CATEGORY_LABELS[course.category] ?? course.category) : "",
        course.format ? formatLabel(course.format) : "",
        course.format ?? "",
        course.instructor?.name ?? "",
        course.schedule ?? "",
      ].join(" "),
    );
    return wanted.every((word) => onCard.some((candidate) => candidate.startsWith(word)));
  });
}
