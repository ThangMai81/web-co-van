import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { BackToTop } from "@/components/navigation/BackToTop";
import { RouteEntryFade } from "@/components/navigation/RouteEntryFade";
import { SkipToContent } from "@/components/navigation/SkipToContent";
import { HashTargetKeeper } from "@/components/navigation/HashTargetKeeper";
import { HolidaySeason } from "@/components/holiday/HolidaySeason";
import { HOLIDAY_SCRIPT } from "@/lib/holiday";
import { CATALOG_FILTER_SCRIPT } from "@/lib/catalogFilters";
import { ApiPreconnect } from "@/components/ApiPreconnect";
import { WaitPageWorker } from "@/components/WaitPageWorker";
import { siteUrl } from "@/lib/siteUrl";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans-raw",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  // Chưa quy tắc CSS nào dùng font này (site hiển thị bằng font hệ thống): không tải trước 10 tệp (~92KB) ở mọi trang.
  // Khi bật font cho toàn site thì bỏ dòng dưới.
  preload: false,
});

const SITE_DESCRIPTION =
  "Sunshine Center đồng hành cùng bạn qua các khóa học, coaching 1:1 và những hành trình trải nghiệm để khai tâm, chữa lành và tìm lại chính mình.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Sunshine Center Đà Nẵng — Khai vấn, khóa học, trải nghiệm",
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
    <html lang="vi" className={beVietnamPro.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Đặt data-holiday, data-dang-loc trên <html> trước lần vẽ đầu (vì vậy cần suppressHydrationWarning). */}
        <script dangerouslySetInnerHTML={{ __html: HOLIDAY_SCRIPT + ";" + CATALOG_FILTER_SCRIPT }} />
      </head>
      <body>
        <ApiPreconnect />
        <SkipToContent />
        <HashTargetKeeper />
        {/* GoogleOAuthProvider chỉ bọc trang /sign-in (xem app/sign-in/page.tsx): đặt ở đây thì mọi trang đều tải
            script đăng nhập Google (~107 KB nén / 287 KB JS) dù chỉ trang đăng nhập dùng. */}
        <RouteEntryFade>{children}</RouteEntryFade>
        <BackToTop />
        <HolidaySeason />
        <WaitPageWorker />
      </body>
    </html>
  );
}
