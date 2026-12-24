import type { StoredUser } from "./auth";

/** Dữ liệu trang "Hành trình 2026" (/hanh-trinh-2026). */
export const JOURNEY_YEAR = 2026;
export const WISH_YEAR = 2027;
export const JOURNEY_PATH = `/hanh-trinh-${JOURNEY_YEAR}`;

/**
 * Bật sau khi back-end có /api/journeys (nhánh feat/hanh-trinh-nam của web-co-van-back-end). Còn tắt thì trang không gọi
 * API: ai cũng thấy các chuyến của cộng đồng (có ghi rõ), lời hẹn lưu trên thiết bị.
 */
export const JOURNEY_API_READY: boolean = false;

const COMMUNITY = "/images/programs/community/";

export type Place = { id: string; name: string; lon: number; lat: number };

export type YearTrip = {
  slug: string;
  when: string;
  title: string;
  shortTitle: string;
  note: string;
  image: string;
  alt: string;
  place: Place;
  /** Độ cao đỉnh (m), chỉ chuyến leo núi. */
  summit?: number;
  /** Số thành viên ghi ở trang chương trình. */
  members?: number;
};

const FANSIPAN: Place = { id: "fansipan", name: "Fansipan, Lào Cai", lon: 103.775, lat: 22.303 };

/**
 * Các chuyến đã diễn ra trong năm, theo thứ tự thời gian. Ngày, số người lấy từ trang chương trình.
 * Độ cao: Kinabalu 4.095 m (Sabah Parks: 4.095,2 m); Fansipan 3.143 m như khắc trên chóp (đo lại năm 2019: 3.147,3 m).
 */
export const YEAR_TRIPS: YearTrip[] = [
  {
    slug: "off-chua-lanh-thang-6",
    when: "20/06/2026",
    title: "Off chữa lành tháng 6",
    shortTitle: "Off chữa lành",
    note: "Hơn 30 người ngồi lại chia sẻ và lắng nghe nhau.",
    image: `${COMMUNITY}off-chua-lanh-vong-tron-chia-se-gallery-4x3.jpg`,
    alt: "Các thành viên ngồi thành vòng tròn chia sẻ trong một kỳ Off chữa lành",
    place: { id: "hcm", name: "TP. Hồ Chí Minh", lon: 106.7, lat: 10.78 },
  },
  {
    slug: "kinabalu-gap-go-chinh-minh",
    when: "Tháng 7/2026",
    title: "Kinabalu, gặp gỡ chính mình",
    shortTitle: "Kinabalu",
    note: "Những vách đá xám trên biển mây và tấm biển Low’s Peak.",
    image: `${COMMUNITY}kinabalu-doan-dinh-cover-4x3.jpg`,
    alt: "Đoàn Sunshine Center trên đỉnh Kinabalu",
    place: { id: "kinabalu", name: "Kinabalu, Malaysia", lon: 116.558, lat: 6.075 },
    summit: 4095,
    members: 18,
  },
  {
    slug: "chinh-phuc-fansipan-noc-nha-dong-duong",
    when: "Tháng 8/2026",
    title: "Fansipan mùa hoa",
    shortTitle: "Fansipan tháng 8",
    note: "Xuyên rừng, qua suối để đứng bên chóp 3.143 m.",
    image: `${COMMUNITY}fansipan-doan-chum-tay-gallery-4x3.jpg`,
    alt: "Cả đoàn chụm tay vào nhau trong chuyến Fansipan tháng 8",
    place: FANSIPAN,
    summit: 3143,
    members: 24,
  },
  {
    slug: "chinh-phuc-fansipan-thang-12-2026",
    when: "10–13/12/2026",
    title: "Trở lại nóc nhà Đông Dương",
    shortTitle: "Fansipan tháng 12",
    note: "Lễ chào cờ trên đỉnh, đêm Gala và những cái ôm ở chân núi.",
    image: `${COMMUNITY}fansipan-t12-dinh-ca-doan-gallery-4x3.jpg`,
    alt: "Cả đoàn áo vàng trên đỉnh Fansipan tháng 12",
    place: FANSIPAN,
    summit: 3143,
    members: 64,
  },
];

export const totalSummit = (trips: YearTrip[]) => trips.reduce((sum, trip) => sum + (trip.summit ?? 0), 0);
export const totalMembers = (trips: YearTrip[]) => trips.reduce((sum, trip) => sum + (trip.members ?? 0), 0);

/** 10381 → "10.381". */
export const formatNumber = (value: number) => value.toLocaleString("vi-VN");

/** id là slug chương trình, hoặc loại chuyến khi chưa có lịch cụ thể. */
export const WISHES: { id: string; title: string; note: string; href: string; askAbout: string }[] = [
  {
    id: "leo-nui",
    title: "Một chuyến leo núi",
    note: "Lịch 2027 sẽ được báo sau.",
    href: "/programs?category=leo-nui",
    askAbout: "chuyến leo núi năm 2027",
  },
  {
    id: "trai-he-khai-tam-2027",
    title: "Trại hè Khai Tâm 2027",
    note: "15–20/06/2027, cho bé 7–14 tuổi.",
    href: "/programs/trai-he-khai-tam-2027",
    askAbout: "chương trình Trại Hè Khai Tâm 2027",
  },
  {
    id: "off-chua-lanh",
    title: "Một kỳ Off chữa lành",
    note: "Lịch 2027 sẽ được báo sau.",
    href: "/programs?category=off-chua-lanh",
    askAbout: "kỳ Off chữa lành năm 2027",
  },
  {
    id: "workshop-khai-phong-noi-tam",
    title: "Workshop Khai Phóng Nội Tâm",
    note: "Trực tuyến qua Zoom, tối thứ 5 hằng tuần.",
    href: "/programs/workshop-khai-phong-noi-tam",
    askAbout: "chương trình Workshop Khai Phóng Nội Tâm",
  },
];

type ApiTrip = { programSlug: string; title: string; year: number | null; status: "joined" | "registered" };

export type MyJourney = {
  /** Chuyến trong năm mà trung tâm xác nhận người này đã đi. */
  joined: YearTrip[];
  /** Chuyến người này đã gửi đăng ký nhưng chưa được xác nhận đã đi. */
  registered: { slug: string; title: string }[];
  wishes: string[];
};

/** null: chưa đăng nhập, chưa có API hoặc lỗi. Trang khi đó hiện các chuyến của cộng đồng. */
export async function fetchMyJourney(): Promise<MyJourney | null> {
  if (!JOURNEY_API_READY) return null;
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/journeys/me?wishYear=${WISH_YEAR}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) return null;
  const { data } = (await res.json()) as { data: { trips: ApiTrip[]; wishes: string[] } };
  const joined = new Set(data.trips.filter((trip) => trip.status === "joined").map((trip) => trip.programSlug));
  return {
    joined: YEAR_TRIPS.filter((trip) => joined.has(trip.slug)),
    registered: data.trips
      .filter((trip) => trip.status === "registered")
      .map((trip) => ({ slug: trip.programSlug, title: trip.title })),
    wishes: data.wishes,
  };
}

const wishKey = (user: StoredUser | null) => `loi-hen:${WISH_YEAR}:${user?.id ?? "khach"}`;

export function readLocalWishes(user: StoredUser | null): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(wishKey(user)) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => WISHES.some((wish) => wish.id === id)) : [];
  } catch {
    return [];
  }
}

/** Trả về nơi đã lưu, để trang nói đúng cho khách biết. Ném lỗi khi không lưu được ở đâu cả. */
export async function saveWishes(user: StoredUser | null, choices: string[]): Promise<"account" | "device"> {
  if (user && JOURNEY_API_READY) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/journeys/wish`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ year: WISH_YEAR, choices }),
    });
    if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "Chưa lưu được");
    return "account";
  }
  localStorage.setItem(wishKey(user), JSON.stringify(choices));
  return "device";
}
