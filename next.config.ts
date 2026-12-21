import type { NextConfig } from "next";

const apiImageUrl = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL)
  : null;

// Ảnh/video trong /public ít khi đổi: cho trình duyệt giữ 7 ngày, sau đó vẫn dùng bản cũ
// trong lúc tải lại ở nền (khách quay lại thấy ảnh ngay).
const staticMediaCache = [
  {
    key: "Cache-Control",
    value: "public, max-age=604800, stale-while-revalidate=2592000",
  },
];

// Header bảo mật cơ bản cho mọi trang (không dùng CSP để tránh chặn nhầm Google, YouTube, ảnh ngoài).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  // CSP tối thiểu (theo node_modules/next/dist/docs/.../content-security-policy.md): chỉ chặn thẻ <base> lạ và việc
  // trang khác nhúng site; không giới hạn script/ảnh/iframe nên Google, YouTube vẫn chạy.
  // Không đặt object-src 'none': ảnh nền dự phòng của video trang chủ/coaching dùng <object type="image/jpeg">.
  { key: "Content-Security-Policy", value: "base-uri 'self'; frame-ancestors 'self'" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // shareImage đọc ảnh trong /public bằng đường dẫn biến đổi, nên Next gói cả thư mục public
  // (kể cả ~62 MB video) vào function của 3 trang chi tiết. Function chỉ cần ảnh, không cần video:
  // bỏ video ra để mỗi lần deploy không tốn thêm Function Storage trên Vercel.
  outputFileTracingExcludes: {
    "/*": ["public/videos/**"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/images/:path*", headers: staticMediaCache },
      { source: "/videos/:path*", headers: staticMediaCache },
    ];
  },
  images: {
    // Ảnh đã tối ưu (WebP, đúng kích thước) được giữ 31 ngày thay vì tạo lại thường xuyên.
    formats: ["image/webp"],
    minimumCacheTTL: 2_678_400,
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      ...(apiImageUrl
        ? [
            {
              protocol: apiImageUrl.protocol === "http:" ? ("http" as const) : ("https" as const),
              hostname: apiImageUrl.hostname,
              port: apiImageUrl.port,
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
