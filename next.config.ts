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

// Địa chỉ khách hay tự gõ (không dấu hoặc tiếng Anh) → trang thật, thay vì báo 404.
// Chuyển hướng tạm thời (307) để sau này vẫn đổi được, trình duyệt không nhớ vĩnh viễn.
const typedAddresses: Record<string, string[]> = {
  "/sign-in": ["/login", "/register", "/signup", "/sign-up", "/dang-nhap", "/dang-ky"],
  "/#lien-he": ["/lien-he", "/contact"],
  "/mission": ["/about", "/gioi-thieu", "/su-menh"],
  "/courses": ["/khoa-hoc"],
  "/programs": ["/chuong-trinh"],
  "/gallery": ["/thu-vien-anh"],
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Nhúng CSS vào HTML: trang vẽ được ngay khi có HTML. Để CSS ở tệp riêng thì nó phải xếp hàng cùng ~15 tệp JS ở máy
    // Render ~0,1 CPU rồi mới vẽ. Đổi lại HTML nặng hơn và CSS không được nhớ đệm riêng.
    inlineCss: true,
    // CSS đã nhúng nên tách nhỏ không tốn thêm lượt tải khi mở trang: chỉ gộp những tệp nhỏ, để mỗi trang không phải
    // mang CSS của trang khác.
    cssChunking: { type: "graph", requestCost: 1000 },
  },
  async redirects() {
    return Object.entries(typedAddresses).flatMap(([destination, sources]) =>
      sources.map((source) => ({ source, destination, permanent: false })),
    );
  },
  // Đường dự phòng cho trình duyệt chặn cookie khác tên miền (Safari/iPhone), xem lib/accountFetch.ts.
  // Chỉ mở đúng những đường dẫn cần cookie đăng nhập.
  async rewrites() {
    const api = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
    if (!api) return [];
    return [
      "/auth/:action(google|register|login|logout|session)",
      "/api/journeys/:action(me|wish)",
      "/api/inquiries",
      "/api/courses/:id/reviews",
    ].map((path) => ({
      source: `/tai-khoan-api${path}`,
      destination: `${api}${path.replace(/\(.*\)/, "")}`,
    }));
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
    // Bỏ hai cỡ mặc định 2048 và 3840: gần như mọi ảnh gốc rộng tối đa ~1600px nên hai cỡ đó chỉ tạo lại cùng một ảnh,
    // mỗi lần mất khoảng 3 giây trên máy chủ gói miễn phí.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // Thêm 512 vào danh sách mặc định: ảnh hai cột trên điện thoại 3x cần ~510px, không có thì phải tải cỡ 640.
    imageSizes: [32, 48, 64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 2_678_400,
    // Ảnh bìa video có ?v= (đổi số khi thay file, xem lib/programVideos.ts); Next chỉ nhận đúng số khai ở đây.
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/images/programs/**", search: "?v=3" },
      { pathname: "/images/programs/**", search: "?v=5" },
    ],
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
