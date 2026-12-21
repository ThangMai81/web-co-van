import { FACEBOOK_URL, YOUTUBE_URL } from "@/lib/social";
import { siteUrl } from "@/lib/siteUrl";

export function organizationSchema() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${base}/#organization`,
    name: "Sunshine Center",
    url: base,
    logo: `${base}/images/Sunshine_brand_without_slogan.png`,
    slogan: "Values Create Brand",
    legalName: "Công ty TNHH Mặt Trời Tỏa Sáng The Sunshine",
    taxID: "0402276590",
    telephone: "+84935626186",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Số 21 đường số 04, Khu đô thị quốc tế Đa Phước",
      addressLocality: "Phường Hải Châu",
      addressRegion: "Đà Nẵng",
      addressCountry: "VN",
    },
    sameAs: [FACEBOOK_URL, YOUTUBE_URL],
  };
}

/**
 * Dữ liệu WebSite cho trang chủ: Google dùng "name" để hiện tên site ("Sunshine Center") trong kết quả tìm kiếm
 * thay cho tên miền. url là trang chủ, viết giống canonical và url của Organization.
 */
export function websiteSchema() {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: "Sunshine Center",
    url: base,
    inLanguage: "vi",
    publisher: { "@id": `${base}/#organization` },
  };
}
