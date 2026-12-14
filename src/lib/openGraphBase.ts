// Phần openGraph dùng chung. Trang nào tự khai báo `openGraph` thì Next THAY CẢ KHỐI của layout
// (không gộp), nên trang chi tiết phải trải lại phần này để không mất og:site_name / og:locale / og:type.
export const OPEN_GRAPH_BASE = {
  type: "website",
  locale: "vi_VN",
  siteName: "Sunshine Center",
} as const;
