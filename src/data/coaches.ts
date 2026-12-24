import { toNewToneStyle } from "@/lib/viTone";
export type Coach = {
  slug: string;
  name: string;
  title: string;
  image: string;
  initials: string;
  accent: string;
  quote: string;
  signatureQuote?: string;
  bio: string;
  approach: string;
  focusAreas: string[];
  isDemo: boolean;
  sessionFee: string;
  availability: string[];
  story: string[];
  experienceYears: number | null;
  coachingHours: number | null;
  outcomes: string[];
  responseTime: string;
  bookingNoticeHours: number | null;
  detailsNeedConfirmation: boolean;
  /** Ảnh thật của coach trong một hoạt động (hiện ở phần "Câu chuyện"); chỉ thêm khi đã xác nhận đúng người. */
  storyPhoto?: { src: string; alt: string; caption: string; diaryHref?: string };
  /** Có khi lấy từ API (MongoDB timestamps); dữ liệu dự phòng không có. */
  updatedAt?: string;
};

export const demoCoaches: Coach[] = [
  {
    slug: "le-thi-kim-yen", name: "Lê Thị Kim Yến", title: "Shining Coach · Sunshine Center",
    image: "/images/Yến.jpg", initials: "KY", accent: "#ffcc00",
    quote: "Lắng nghe để bạn nhìn rõ điều mình mong muốn và chọn bước đi phù hợp với hoàn cảnh riêng.",
    signatureQuote: "Khi được lắng nghe đủ lâu và đủ an toàn, mỗi người đều tự tìm ra bước đi của riêng mình.",
    bio: "Cô Yến cùng bạn gọi tên điều đang vướng, làm rõ điều bạn thật sự mong muốn và chọn một bước đi phù hợp với hoàn cảnh riêng. Buổi trò chuyện bắt đầu bằng lắng nghe, không phán xét và không áp đặt một khuôn mẫu chung.",
    approach: "Một phiên thường đi qua ba bước: cô lắng nghe câu chuyện của bạn, đặt câu hỏi để bạn tự nhìn rõ hơn, rồi hai bên cùng chốt một việc nhỏ bạn muốn thử trước buổi gặp sau.",
    focusAreas: ["Bình an nội tâm", "Giá trị bản thân", "Chuyển hóa"], isDemo: false,
    sessionFee: "Trao đổi khi đặt lịch",
    availability: ["Tối các ngày trong tuần", "Sáng thứ Bảy & Chủ nhật", "Hẹn giờ khác theo nhu cầu"],
    story: [
      "Cô Yến tin rằng ai cũng có lúc phải dừng lại giữa guồng quay công việc, gia đình và những kỳ vọng xung quanh để hỏi lại chính mình: mình đang thật sự cần gì? Những câu hỏi ấy thường không có lời giải sẵn, nhưng sẽ rõ dần khi được lắng nghe đủ lâu và đủ an toàn.",
      "Đồng hành cùng Sunshine Center qua các khóa Khai Vấn, Khai Phóng Bản Thân, những chuyến đi chinh phục đỉnh núi và các buổi off chữa lành, cô nhận ra thay đổi bền vững hiếm khi đến từ lời khuyên. Nó đến khi mỗi người tự nhìn thấy nguồn lực của mình và dám bước một bước nhỏ, đúng với hoàn cảnh riêng.",
      "Vì vậy trong mỗi phiên khai vấn, cô Yến chủ yếu lắng nghe và đặt câu hỏi, không phán xét, không áp đặt khuôn mẫu chung. Mục tiêu là khi kết thúc buổi trò chuyện, bạn nhẹ lòng hơn, hiểu mình hơn và biết rõ việc tiếp theo mình muốn làm.",
    ],
    experienceYears: null, coachingHours: null,
    outcomes: ["Làm rõ điều bạn đang cần", "Nhìn thấy thế mạnh và nguồn lực sẵn có", "Chọn bước tiếp theo phù hợp với hoàn cảnh của bạn"],
    responseTime: "Gọi lại trong 1–2 ngày làm việc",
    bookingNoticeHours: 24, detailsNeedConfirmation: false,
    // Drive Sunshine, "Ảnh tại hội trường" (HND00244); người dùng xác nhận là cô Yến ngày 22/12/2026.
    storyPhoto: {
      src: "/images/coaching/co-yen-chia-se-fansipan-4x5.jpg",
      alt: "Cô Yến cầm micro chia sẻ trước màn hình chúc mừng đoàn chinh phục Fansipan",
      caption: "Cô Yến chia sẻ cùng đoàn tại Lan Rừng Retreat sau chuyến chinh phục Fansipan tháng 12/2026.",
      diaryHref: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary",
    },
  },
  {
    slug: "nguyen-mai-phuong-demo", name: "Nguyễn Mai Phương", title: "Người đồng hành · Hồ sơ demo",
    // Hồ sơ demo: chưa có ảnh thật => hiện chữ viết tắt trên nền màu (chờ ảnh được duyệt)
    image: "", initials: "MP", accent: "#6ca7dc",
    quote: "Khi lắng nghe điều quan trọng với mình, bạn có thể chọn một hướng đi sáng rõ hơn.",
    bio: "Mai Phương là danh tính minh họa được tạo cho bản demo website. Hồ sơ mô phỏng một người đồng hành về định hướng nghề nghiệp và phát triển giá trị cá nhân.",
    approach: "Bắt đầu từ câu chuyện hiện tại, cùng gọi tên ưu tiên và chia nhỏ lựa chọn thành những bước có thể thử trong đời sống.",
    focusAreas: ["Sự nghiệp", "Giá trị bản thân"], isDemo: true,
    sessionFee: "600.000đ / 60 phút · giá demo",
    availability: ["Thứ Hai · 19:00–21:00", "Thứ Tư · 19:00–21:00", "Thứ Bảy · 09:00–12:00"],
    story: [
      "Câu chuyện minh họa: Mai Phương từng đứng trước nhiều lựa chọn nghề nghiệp nhưng khó gọi tên điều mình thật sự coi trọng. Thay vì tìm một câu trả lời hoàn hảo, Phương bắt đầu thử những bước nhỏ, ghi nhận điều đem lại năng lượng và học cách đặt ranh giới lành mạnh.",
      "Trải nghiệm đó khơi nguồn mong muốn đồng hành cùng những người đang ở ngã rẽ, để họ tự tìm ra hướng đi hợp với giá trị và cuộc sống của mình.",
    ],
    experienceYears: 5, coachingHours: 800,
    outcomes: ["Ưu tiên nghề nghiệp rõ ràng hơn", "Tự tin thử nghiệm hướng đi mới", "Chia mục tiêu thành hành động nhỏ, khả thi"],
    responseTime: "Trong 24 giờ làm việc · minh họa",
    bookingNoticeHours: 48, detailsNeedConfirmation: false,
  },
  {
    slug: "tran-minh-ha-demo", name: "Trần Minh Hà", title: "Người đồng hành · Hồ sơ demo",
    image: "", initials: "MH", accent: "#a78bd4",
    quote: "Một cuộc trò chuyện an toàn có thể mở ra cách nhìn mới cho những mối quan hệ thân thuộc.",
    bio: "Minh Hà là danh tính minh họa được tạo cho bản demo website. Hồ sơ mô phỏng một người đồng hành về giao tiếp, gia đình và các mối quan hệ.",
    approach: "Cùng lắng nghe nhiều góc nhìn, nhận diện điều mỗi người đang cần và tìm cách kết nối phù hợp với hoàn cảnh.",
    focusAreas: ["Gia đình & quan hệ", "Bình an nội tâm"], isDemo: true,
    sessionFee: "700.000đ / 60 phút · giá demo",
    availability: ["Thứ Ba · 19:00–21:00", "Thứ Năm · 19:00–21:00", "Chủ Nhật · 09:00–12:00"],
    story: [
      "Câu chuyện minh họa: Minh Hà từng nhận ra rằng trong những cuộc trò chuyện gia đình, ai cũng muốn được thấu hiểu nhưng thường chỉ kịp phản hồi từ góc nhìn của mình. Hà tập lắng nghe nhu cầu phía sau lời nói và gọi tên cảm xúc trước khi tìm cách giải quyết.",
      "Hà muốn đồng hành với cha mẹ và các gia đình đang gặp khó khăn trong kết nối, để mỗi người có thêm cơ hội nói thật điều mình cần và lắng nghe nhau bình tĩnh hơn.",
    ],
    experienceYears: 4, coachingHours: 620,
    outcomes: ["Nhận diện nhu cầu trong mối quan hệ", "Thực hành giao tiếp ít phán xét hơn", "Tìm cách kết nối phù hợp với hoàn cảnh gia đình"],
    responseTime: "Trong 24 giờ làm việc · minh họa",
    bookingNoticeHours: 48, detailsNeedConfirmation: false,
  },
  {
    slug: "pham-thu-huong-demo", name: "Phạm Thu Hương", title: "Người đồng hành · Hồ sơ demo",
    image: "", initials: "TH", accent: "#e79d73",
    quote: "Bạn không cần có ngay mọi câu trả lời để bắt đầu một thay đổi nhỏ.",
    bio: "Thu Hương là danh tính minh họa được tạo cho bản demo website. Hồ sơ mô phỏng một người đồng hành trong hành trình chuyển hóa và xây dựng sự tự tin.",
    approach: "Tạo không gian để nhìn lại thói quen, nhận ra nguồn lực sẵn có và chọn một hành động nhỏ, cụ thể cho tuần tiếp theo.",
    focusAreas: ["Chuyển hóa", "Giá trị bản thân", "Sự nghiệp"], isDemo: true,
    sessionFee: "650.000đ / 60 phút · giá demo",
    availability: ["Thứ Hai · 19:00–21:00", "Thứ Sáu · 19:00–21:00", "Chủ Nhật · 14:00–17:00"],
    story: [
      "Câu chuyện minh họa: Thu Hương từng đặt ra nhiều mục tiêu cùng lúc rồi tự trách mình khi không thể theo đuổi tất cả. Hương bắt đầu thay đổi bằng cách quan sát thói quen, chọn một điều quan trọng nhất và kiên trì với hành động nhỏ mỗi tuần.",
      "Từ trải nghiệm đó, Hương muốn đi cùng những người đang mất tự tin hoặc quá tải, giúp họ nhận ra điều mình đã làm được và xây lại nhịp sống theo cách bền vững hơn.",
    ],
    experienceYears: 6, coachingHours: 940,
    outcomes: ["Nhận diện thói quen đang cản trở", "Củng cố sự tự tin qua tiến bộ nhỏ", "Xây dựng nhịp hành động bền vững"],
    responseTime: "Trong 24 giờ làm việc · minh họa",
    bookingNoticeHours: 48, detailsNeedConfirmation: false,
  },
];

function mergeCoachDetails(coach: Coach, fallback?: Coach): Coach {
  const isDemo = coach.isDemo || fallback?.isDemo || false;
  return {
    ...fallback,
    ...coach,
    isDemo,
    // Hồ sơ demo không có ảnh chân dung thật: hiển thị chữ viết tắt thay vì mượn ảnh người khác.
    image: isDemo ? "" : coach.image || fallback?.image || "",
    // DB còn lưu kiểu dấu cũ ("Chuyển hoá"): đưa về kiểu mới để khớp bộ lọc và chữ trên trang.
    focusAreas: (coach.focusAreas?.length ? coach.focusAreas : fallback?.focusAreas ?? []).map(toNewToneStyle),
    story: coach.story?.length ? coach.story : fallback?.story ?? [coach.bio],
    sessionFee: coach.sessionFee || fallback?.sessionFee || "Liên hệ Sunshine Center để xác nhận",
    availability: coach.availability?.length ? coach.availability : fallback?.availability ?? ["Liên hệ để hỏi lịch trống"],
    experienceYears: coach.experienceYears ?? fallback?.experienceYears ?? null,
    coachingHours: coach.coachingHours ?? fallback?.coachingHours ?? null,
    outcomes: coach.outcomes?.length ? coach.outcomes : fallback?.outcomes ?? ["Cùng coach xác định mục tiêu phù hợp với bạn"],
    responseTime: coach.responseTime || fallback?.responseTime || "Sunshine Center sẽ xác nhận thời gian phản hồi",
    bookingNoticeHours: coach.bookingNoticeHours ?? fallback?.bookingNoticeHours ?? null,
    detailsNeedConfirmation: coach.detailsNeedConfirmation ?? fallback?.detailsNeedConfirmation ?? true,
  };
}

// Tạm thời chỉ hiển thị coach thật; hồ sơ demo chỉ dùng làm dữ liệu bổ sung.
const fallbackCoaches = demoCoaches.filter((coach) => !coach.isDemo);

export async function getCoaches(): Promise<Coach[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return fallbackCoaches;
  try {
    const { getStaticApiJson } = await import("@/lib/apiCache");
    const result = (await getStaticApiJson("/api/coaches", 300)) as { data?: Coach[] };
    return result.data?.length
      ? result.data.map((coach) => mergeCoachDetails(coach, demoCoaches.find((item) => item.slug === coach.slug)))
      : fallbackCoaches;
  } catch {
    return fallbackCoaches;
  }
}

export async function getCoach(slug: string): Promise<Coach | null> {
  const fallback = fallbackCoaches.find((coach) => coach.slug === slug) ?? null;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return fallback;
  try {
    const { getStaticApiJson } = await import("@/lib/apiCache");
    const result = (await getStaticApiJson(`/api/coaches/${encodeURIComponent(slug)}`, 300)) as { data?: Coach };
    return result.data ? mergeCoachDetails(result.data, fallback ?? undefined) : fallback;
  } catch {
    return fallback;
  }
}
