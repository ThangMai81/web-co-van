// Giá chưa công bố: giao diện không hiện giá, nhưng dữ liệu truyền cho client component nằm nguyên trong mã trang
// (xem mã nguồn là đọc được). Bỏ các trường giá ngay khi nhận dữ liệu, trước khi lưu đệm và dựng trang.
// Khi nào công bố giá thì bỏ bước này và thêm lại `price` vào types.
const PRICE_KEYS = new Set(["price", "originalPrice"]);

export function stripPrices(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripPrices);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !PRICE_KEYS.has(key))
      .map(([key, item]) => [key, stripPrices(item)]),
  );
}
