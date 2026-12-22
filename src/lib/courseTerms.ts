// Tên hai khóa nền của Sunshine, dữ liệu khóa học hay viết tắt. Nghĩa lấy từ chính tên khóa
// "Khóa After Kiến Thức - Coach Chữa Lành & Coach Nâng Tầm".
const TERMS: Record<string, string> = {
  CNT: "Coach Nâng Tầm",
  CCL: "Coach Chữa Lành",
};

/** "…kiến thức CNT, CCL" → "…kiến thức Coach Nâng Tầm (CNT), Coach Chữa Lành (CCL)". Câu đã có tên đầy đủ thì giữ nguyên. */
export function spellOutCourseTerms(text: string): string {
  return Object.entries(TERMS).reduce(
    (result, [short, full]) =>
      result.toLowerCase().includes(full.toLowerCase())
        ? result
        : result.replace(new RegExp(`\\b${short}\\b`), `${full} (${short})`),
    text,
  );
}
