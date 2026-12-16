/**
 * Kết quả khảo sát sau chuyến đi, gắn theo slug chương trình.
 * Số liệu lấy từ bảng trả lời Google Forms của Sunshine.
 *
 * `quotes`: chỉ thêm câu cảm nhận khi người viết đã đồng ý cho đăng lên web
 * (form khảo sát chưa hỏi quyền này). Mảng rỗng thì phần trích dẫn không hiện.
 */
export type ProgramSurveyMetric = {
  /** Số người trả lời đồng ý / chọn mức này */
  count: number;
  label: string;
};

export type ProgramSurveyQuote = {
  text: string;
  /** Tên hoặc cách gọi mà người viết đồng ý cho hiện */
  author: string;
};

export type ProgramSurvey = {
  respondents: number;
  /** Con số chính hiện to nhất */
  headline: ProgramSurveyMetric;
  metrics: ProgramSurveyMetric[];
  quotes: ProgramSurveyQuote[];
};

export const PROGRAM_SURVEYS: Record<string, ProgramSurvey> = {
  "chinh-phuc-fansipan-noc-nha-dong-duong": {
    respondents: 18,
    headline: { count: 18, label: "người sẵn lòng giới thiệu Sunshine cho bạn bè, người thân" },
    metrics: [
      { count: 18, label: "thấy hài lòng với chuyến đi" },
      { count: 16, label: "đánh giá sự chăm sóc của đội ngũ là Tốt" },
    ],
    quotes: [],
  },
};
