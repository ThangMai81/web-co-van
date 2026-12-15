/** Số điện thoại để bấm gọi: chỉ giữ chữ số và dấu +. */
export function telDigits(raw: string) {
  return raw.replace(/[^\d+]/g, "");
}

/** Số di động VN 10 số viết tách cho dễ đọc: 0935626186 → 0935 626 186; số khác giữ nguyên. */
export function formatPhone(raw: string) {
  const digits = telDigits(raw);
  return /^0\d{9}$/.test(digits) ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` : raw.trim();
}

/**
 * Đường dẫn bấm gọi theo chuẩn quốc tế: 0935626186 → tel:+84935626186.
 * Gọi được cả từ sim nước ngoài (vd khách chuyến Kinabalu, người thân ở nước ngoài); trong nước vẫn gọi bình thường.
 */
export function telHref(raw: string) {
  const digits = telDigits(raw);
  if (/^0\d{9}$/.test(digits)) return `tel:+84${digits.slice(1)}`;
  if (/^84\d{9}$/.test(digits)) return `tel:+${digits}`;
  return `tel:${digits}`;
}
