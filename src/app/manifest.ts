import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sunshine Center",
    short_name: "Sunshine",
    description:
      "Sunshine Center đồng hành cùng bạn qua các khóa học, coaching 1:1 và những hành trình trải nghiệm.",
    lang: "vi",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#142850",
    icons: [{ src: "/icon.png", sizes: "192x192", type: "image/png" }],
  };
}
