import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { BackToTop } from "@/components/navigation/BackToTop";
import { RouteEntryFade } from "@/components/navigation/RouteEntryFade";
import { SkipToContent } from "@/components/navigation/SkipToContent";
import { ApiPreconnect } from "@/components/ApiPreconnect";
import { VietnameseFormValidation } from "@/components/VietnameseFormValidation";
import { siteUrl } from "@/lib/siteUrl";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans-raw",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

const SITE_DESCRIPTION =
  "Sunshine Center đồng hành cùng bạn qua các khóa học, coaching 1:1 và những hành trình trải nghiệm để khai tâm, chữa lành và tìm lại chính mình.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Sunshine Center — Giá trị tạo nên thương hiệu",
    template: "%s — Sunshine Center",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...OPEN_GRAPH_BASE,
    // Không đặt description ở đây: Next tự lấy mô tả riêng của từng trang cho og:description.
    // Ảnh chia sẻ mặc định: src/app/opengraph-image.jpg (trang chi tiết tự đặt ảnh riêng).
  },
  // Biểu tượng tab/màn hình chính: src/app/favicon.ico, icon.png, apple-icon.png (bản thu nhỏ của logo).
};

export const viewport: Viewport = {
  // Màu thanh địa chỉ trình duyệt trên điện thoại, theo màu xanh thương hiệu.
  themeColor: "#142850",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable} data-scroll-behavior="smooth">
      <body>
        <ApiPreconnect />
        <VietnameseFormValidation />
        <SkipToContent />
        {/* GoogleOAuthProvider chỉ bọc trang /sign-in (xem app/sign-in/page.tsx): đặt ở đây thì mọi trang đều tải
            script đăng nhập Google (~107 KB nén / 287 KB JS) dù chỉ trang đăng nhập dùng. */}
        <RouteEntryFade>{children}</RouteEntryFade>
        <BackToTop />
      </body>
    </html>
  );
}
