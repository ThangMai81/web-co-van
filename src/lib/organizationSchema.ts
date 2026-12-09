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
    telephone: "+84935626186",
    sameAs: [FACEBOOK_URL, YOUTUBE_URL],
  };
}
