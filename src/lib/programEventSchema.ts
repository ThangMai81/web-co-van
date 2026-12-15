import { siteUrl } from "@/lib/siteUrl";
import type { ProgramRegistration } from "@/types/program";

type ProgramEventFields = {
  slug: string;
  title: string;
  description?: string;
  schedule?: string;
  location?: string;
  format?: string;
  status?: string;
  registration?: ProgramRegistration;
};

/**
 * schema.org Offer khi đang mở đăng ký và có giá (0 = miễn phí): Google hiển thị giá vé trong kết quả sự kiện.
 * Hết chỗ → SoldOut; hạn đăng ký → validThrough.
 */
function registrationOffer(registration: ProgramRegistration | undefined, url: string) {
  if (!registration?.isOpen || typeof registration.price !== "number") return null;
  const { seatsTotal, seatsTaken = 0, deadline } = registration;
  const soldOut = typeof seatsTotal === "number" && seatsTotal > 0 && seatsTaken >= seatsTotal;
  return {
    "@type": "Offer",
    url,
    price: registration.price,
    priceCurrency: "VND",
    availability: soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
    ...(deadline ? { validThrough: deadline } : {}),
  };
}

/** "Khu du lịch sinh thái Ba Vì, Hà Nội" -> PostalAddress { addressLocality: "Hà Nội", addressCountry: "VN" }. */
function postalAddress(location: string) {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  const malaysia = /malaysia/i.test(location);
  const locality = parts.length > 1 ? parts[parts.length - 1] : undefined;
  return {
    "@type": "PostalAddress",
    streetAddress: location,
    ...(locality && !/^(việt nam|malaysia)$/i.test(locality) ? { addressLocality: locality } : {}),
    addressCountry: malaysia ? "MY" : "VN",
  };
}

function isoDate(day: string, month: string, year: string): string {
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

/**
 * Dữ liệu schema.org Event cho trang chương trình, chỉ khi lịch có ngày cụ thể (dd/mm/yyyy).
 * Lịch kiểu "19h00 Thứ 5 hàng tuần" hay "tháng 9/2026" không có ngày rõ nên bỏ qua.
 */
export function programEventSchema(program: ProgramEventFields, image: string) {
  const dates = [...(program.schedule ?? "").matchAll(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g)].map((m) =>
    isoDate(m[1], m[2], m[3]),
  );
  if (dates.length === 0) return null;

  const base = siteUrl();
  const url = `${base}/programs/${program.slug}`;
  const online = program.format === "online";
  const offer = registrationOffer(program.registration, url);
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: program.title,
    ...(program.description ? { description: program.description } : {}),
    startDate: dates[0],
    endDate: dates[1] ?? dates[0],
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url }
      : { "@type": "Place", name: program.location || "Việt Nam", address: postalAddress(program.location || "Việt Nam") },
    image: [image.startsWith("http") ? image : `${base}${image}`],
    url,
    organizer: { "@type": "Organization", "@id": `${base}/#organization`, name: "Sunshine Center", url: base },
    ...(offer ? { offers: offer } : {}),
  };
}
