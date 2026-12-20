import type { Metadata } from "next";

const SUFFIX = " — Sunshine Center";
const MAX_TITLE = 65; // Google thường cắt tiêu đề kết quả tìm kiếm quanh 60–65 ký tự

/**
 * Tiêu đề thẻ <title> cho trang chi tiết: tên dài (vd "Khóa Học Khai Vấn - Đánh Thức Mặt Trời Bên Trong Bạn")
 * thì bỏ đuôi " — Sunshine Center" để phần tên không bị cắt "…" trên Google.
 */
/**
 * Metadata cho trang 404. Trang chi tiết ([slug]) khi không có dữ liệu cũng trả đúng metadata này:
 * nếu trả title khác (vd "Khóa học"), RSC payload mang title đó và lúc hydrate đổi tiêu đề thẻ trình duyệt
 * từ "Không tìm thấy trang" thành "Khóa học", dù HTML server đúng.
 */
export const NOT_FOUND_METADATA: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false, follow: true },
};

export function detailTitle(name: string): Metadata["title"] {
  return name.length + SUFFIX.length > MAX_TITLE ? { absolute: name } : name;
}
