/** Rút gọn đoạn mô tả thành câu mô tả trang (thẻ meta), khoảng 160 ký tự, không cắt giữa chữ. */
export function metaDescription(text: string | undefined | null, max = 160): string | undefined {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return undefined;
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:\-–—\s]+$/, "")}…`;
}
