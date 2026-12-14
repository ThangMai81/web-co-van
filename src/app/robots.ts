import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /sign-in và /forgot-password KHÔNG chặn ở đây: hai trang có thẻ noindex, Google phải
      // thu thập được trang mới đọc được thẻ đó (chặn trong robots.txt thì /sign-in — có link ở mọi trang —
      // vẫn có thể hiện trên kết quả tìm kiếm dạng "không có thông tin"). Link đặt lại mật khẩu chỉ có
      // trong email nên vẫn chặn.
      disallow: ["/reset-password/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
