/**
 * Nhãn hình thức học thống nhất trên toàn site (khóa học dữ liệu ghi "Online", "Trực tuyến (Online)"...,
 * còn buổi học và chương trình hiển thị "Trực tuyến" / "Trực tiếp"). Cách ghi khác (vd "Online & offline") giữ nguyên.
 */
export function formatLabel(format: string | null | undefined): string {
  const value = (format ?? "").trim();
  if (/^(online|trực tuyến(\s*\(online\))?)$/i.test(value)) return "Trực tuyến";
  if (/^(offline|trực tiếp(\s*\(offline\))?)$/i.test(value)) return "Trực tiếp";
  return value;
}
