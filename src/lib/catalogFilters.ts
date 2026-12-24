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

const CATEGORIES = { programs: Object.keys(CATEGORY_LABELS), courses: Object.keys(COURSE_CATEGORY_LABELS) };

/**
 * Chạy trong HTML trước khi vẽ, khi mở thẳng link có bộ lọc: trang dựng sẵn luôn chứa đủ danh sách nên phải che phần thừa
 * tới khi trình duyệt lọc xong (useCatalogSearch gỡ data-dang-loc; kiểu dáng ở globals.css).
 * - "loai": chỉ lọc theo loại → ẩn đúng các thẻ khác loại, thẻ cần xem hiện ngay;
 * - "het": lọc kiểu khác (tìm chữ, thời gian, sắp xếp) → tạm ẩn cả danh sách.
 */
export const CATALOG_FILTER_SCRIPT = `(function(){var m=/^\\/(programs|courses)$/.exec(location.pathname);if(!m||!location.search)return;var q=new URLSearchParams(location.search),c=q.get("category"),d=document,h=d.documentElement.dataset;if(q.get("status")||q.get("sort")||q.get("search")){h.dangLoc="het";return}if(${JSON.stringify(CATEGORIES)}[m[1]].indexOf(c)<0)return;h.dangLoc="loai";var s=d.createElement("style"),i='[data-catalog-item="'+c+'"]',p='html[data-dang-loc="loai"] .catalog-filtered ';s.textContent=p+"[data-catalog-item]:not("+i+"),"+p+"section:not(:has("+i+")){display:none}"+p+'[data-catalog-only="'+c+'"]{display:block}';d.head.appendChild(s)})()`;
