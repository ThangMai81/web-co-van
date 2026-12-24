import { COURSE_CATEGORY_LABELS } from "./courseLabels";
import { CATEGORY_LABELS, STATUS_LABELS } from "./programLabels";

/**
 * Bộ lọc của /programs và /courses, đọc từ URL ở trình duyệt.
 * Giá trị lạ (link cũ, gõ tay) thì bỏ qua, hiện như "Tất cả" thay vì một danh sách rỗng.
 */
export type ProgramFilters = { category?: string; status?: string; sort?: string };
export type CourseFilters = { category?: string; sort?: string; search?: string };

// Chỉ các cách sắp xếp đang hiện trên giao diện: giá chưa công bố nên không nhận sort theo giá từ URL.
const PROGRAM_SORTS = new Set(["newest"]);
const COURSE_SORTS = new Set(["newest", "rating-desc"]);

const known = (value: string | null, allowed: (key: string) => boolean) => (value && allowed(value) ? value : undefined);

export function readProgramFilters(search: string): ProgramFilters {
  const params = new URLSearchParams(search);
  return {
    category: known(params.get("category"), (key) => Object.hasOwn(CATEGORY_LABELS, key)),
    status: known(params.get("status"), (key) => Object.hasOwn(STATUS_LABELS, key)),
    sort: known(params.get("sort"), (key) => PROGRAM_SORTS.has(key)),
  };
}

export function readCourseFilters(search: string): CourseFilters {
  const params = new URLSearchParams(search);
  return {
    category: known(params.get("category"), (key) => Object.hasOwn(COURSE_CATEGORY_LABELS, key)),
    sort: known(params.get("sort"), (key) => COURSE_SORTS.has(key)),
    // Cắt như ô tìm kiếm (maxLength 100): URL gõ tay dài không bị in lại nguyên văn.
    search: params.get("search")?.trim().slice(0, 100).trim() || undefined,
  };
}

// Tiêu đề tab theo bộ lọc (vd. "Trại hè · Sắp diễn ra · Chương trình"): lịch sử trình duyệt và máy đọc màn hình
// phân biệt được các trang đã lọc. Canonical vẫn là trang không lọc.
export function programsTitle({ category, status }: ProgramFilters) {
  const parts = [
    category && CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS],
    status && STATUS_LABELS[status as keyof typeof STATUS_LABELS],
  ].filter(Boolean);
  return parts.length > 0 ? [...parts, "Chương trình"].join(" · ") : "Chương trình leo núi, trại hè, workshop";
}

export function coursesTitle({ category, search }: CourseFilters) {
  const keyword = search?.slice(0, 40);
  const parts = [category && COURSE_CATEGORY_LABELS[category], keyword && `Tìm “${keyword}”`].filter(Boolean);
  return parts.length > 0 ? [...parts, "Khóa học"].join(" · ") : "Khóa học coach, chữa lành và trẻ em";
}

/**
 * Chạy trong HTML trước khi vẽ: trang dựng sẵn luôn chứa đủ danh sách, nên mở thẳng link có bộ lọc thì tạm ẩn danh sách
 * (globals.css) tới khi trình duyệt lọc xong, khỏi nháy cả danh sách. useCatalogSearch gỡ dấu này.
 */
export const CATALOG_FILTER_SCRIPT = `if(/^\\/(programs|courses)$/.test(location.pathname)&&/[?&](category|status|sort|search)=/.test(location.search))document.documentElement.dataset.dangLoc=""`;
