import type { Metadata } from "next";

const SUFFIX = " — Sunshine Center";
const MAX_TITLE = 65; // Google thường cắt tiêu đề kết quả tìm kiếm quanh 60–65 ký tự

/**
 * Tiêu đề thẻ <title> cho trang chi tiết: tên dài (vd "Khóa Học Khai Vấn - Đánh Thức Mặt Trời Bên Trong Bạn")
 * thì bỏ đuôi " — Sunshine Center" để phần tên không bị cắt "…" trên Google.
 */
export function detailTitle(name: string): Metadata["title"] {
  return name.length + SUFFIX.length > MAX_TITLE ? { absolute: name } : name;
}
