/** Năm hiện tại theo giờ Việt Nam (máy chủ chạy UTC), vd. "2026". Dùng được ở cả server lẫn client. */
export function vietnamYear() {
  return new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric" });
}
