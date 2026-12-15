// Các họ phổ biến ở Việt Nam (chữ thường). Dùng để đoán thứ tự tên:
// "Lê Thị Kim Yến" (họ trước) → "Y"; "Yến Lê" (kiểu Tây, họ sau) → "Y".
const COMMON_SURNAMES = new Set([
  "nguyễn", "trần", "lê", "phạm", "hoàng", "huỳnh", "phan", "vũ", "võ", "đặng", "bùi", "đỗ",
  "hồ", "ngô", "dương", "lý", "đinh", "trương", "mai", "đoàn", "lâm", "trịnh", "đào", "cao",
]);

/** Chữ cái đại diện cho tên gọi (tên riêng) của một người, viết hoa. */
export function nameInitial(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0];
  const last = words[words.length - 1];
  const lastIsSurname = words.length > 1 && COMMON_SURNAMES.has(last.toLocaleLowerCase("vi"));
  const firstIsSurname = COMMON_SURNAMES.has(first.toLocaleLowerCase("vi"));
  const given = lastIsSurname && !firstIsSurname ? first : last;
  return given.charAt(0).toLocaleUpperCase("vi");
}
