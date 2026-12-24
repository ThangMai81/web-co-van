import type { StoredUser } from "./auth";

export type JourneyMoment = {
  id: string;
  when: string;
  title: string;
  note: string;
  image: string;
  href: string;
};

/** isSample: true thì popup giới thiệu đây là các chuyến của cộng đồng, không nói là chuyến người xem đã đi. */
export type UserJourney = { moments: JourneyMoment[]; isSample: boolean };

const COMMUNITY = "/images/programs/community/";

/** Các chuyến có thật của trung tâm trong năm 2026, nhưng KHÔNG phải lịch sử của người đang đăng nhập. */
const SAMPLE_MOMENTS: JourneyMoment[] = [
  {
    id: "kinabalu-t7",
    when: "Tháng 7/2026",
    title: "Kinabalu, gặp gỡ chính mình",
    note: "Những vách đá xám trên biển mây và tấm biển Low’s Peak.",
    image: `${COMMUNITY}kinabalu-doan-dinh-cover-4x3.jpg`,
    href: "/programs/kinabalu-gap-go-chinh-minh#program-diary",
  },
  {
    id: "fansipan-t8",
    when: "Tháng 8/2026",
    title: "Fansipan mùa hoa",
    note: "Xuyên rừng, qua suối để đứng bên chóp 3.143m.",
    image: `${COMMUNITY}fansipan-doan-chum-tay-gallery-4x3.jpg`,
    href: "/programs/chinh-phuc-fansipan-noc-nha-dong-duong#program-diary",
  },
  {
    id: "fansipan-t12",
    when: "10–13/12/2026",
    title: "Trở lại nóc nhà Đông Dương",
    note: "Lễ chào cờ trên đỉnh, đêm Gala và những cái ôm ở chân núi.",
    image: `${COMMUNITY}fansipan-t12-dinh-ca-doan-gallery-4x3.jpg`,
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary",
  },
];

/**
 * TODO(nối dữ liệu thật): back-end chưa lưu ai đã tham gia chuyến nào. User chỉ có tên/email/ảnh, còn Inquiry là
 * phiếu đăng ký tư vấn (chưa xác nhận chỗ) và chỉ admin đọc được. Khi có đường API trả các chuyến đã đi của chính
 * người đăng nhập (vd. GET /auth/me/journey?year=…, gửi kèm cookie), gọi nó ở đây và trả `isSample: false`.
 * Trả `moments: []` thì popup không hiện.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- giữ sẵn tham số cho API thật
export async function loadUserJourney(user: StoredUser, year: number): Promise<UserJourney> {
  return { moments: SAMPLE_MOMENTS, isSample: true };
}
