import { Playfair_Display } from "next/font/google";

/**
 * Font tiêu đề "editorial" cho các trang chi tiết (chương trình, khóa học).
 * Cùng họ Playfair Display đã dùng ở hero trang Sứ mệnh để thống nhất nhận diện.
 * Gắn `editorialFont.variable` lên phần tử gốc của trang, rồi dùng class `font-editorial`.
 * KHÔNG gắn ở <html> trong layout gốc: next/font sẽ preload font này (~96KB) trên MỌI trang.
 * Hiện gắn ở: CoursesPage, CourseDetailPage, ProgramDetailPage.
 */
export const editorialFont = Playfair_Display({
  variable: "--font-editorial-raw",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
  // Bản build production gộp CSS nên Next liệt kê font này để preload ở MỌI trang (kể cả trang không dùng),
  // ~96KB tranh băng thông với ảnh đầu trang. Tắt preload: trình duyệt chỉ tải khi trang thật sự dùng
  // font-editorial; Next tự tạo font dự phòng cùng số đo nên lúc đổi font gần như không xô lệch.
  preload: false,
});
