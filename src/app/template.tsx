import type { ReactNode } from "react";
// CSS chung nạp ở đây chứ không ở layout.tsx: Next gắn kèm toàn bộ CSS của layout gốc cho trang báo lỗi toàn cục
// (global-error, vốn tự viết kiểu dáng riêng), nên mỗi trang phải gửi thêm một bản CSS chung (~146 KB, nén 23 KB) thừa.
import "./globals.css";
import "@/components/holiday/holiday-header.css";

export default function RootTemplate({ children }: { children: ReactNode }) {
  return children;
}
