// Phần openGraph dùng chung. Trang nào tự khai báo `openGraph` thì Next THAY CẢ KHỐI của layout
// (không gộp), nên trang chi tiết phải trải lại phần này để không mất og:site_name / og:locale / og:type.
// Lưu ý ảnh: ảnh mặc định src/app/opengraph-image.jpg thuộc đoạn gốc; trang ở thư mục con (vd. /courses) tự
// khai `openGraph` mà không có `images` thì MẤT og:image (twitter:card rơi về "summary") — đã thử 20/12/2026.
// Vì vậy trang nào khai `openGraph` thì phải kèm `images` (trừ trang chủ); /coaching và /courses để nguyên nên dùng ảnh mặc định.
export const OPEN_GRAPH_BASE = {
  type: "website",
  locale: "vi_VN",
  siteName: "Sunshine Center",
} as const;
