// Thống nhất kiểu bỏ dấu thanh: "hoá/toả/thuỷ" (kiểu cũ) -> "hóa/tỏa/thủy" (kiểu mới, đang dùng cho "Khóa học").
// Chỉ đổi vần mở oa/oe/uy ở cuối âm tiết (không đổi "hoàn", "khoảng", "quý").
const TONES: Record<string, [string, string]> = {
  "à": ["ò", "a"], "á": ["ó", "a"], "ả": ["ỏ", "a"], "ã": ["õ", "a"], "ạ": ["ọ", "a"],
  "è": ["ò", "e"], "é": ["ó", "e"], "ẻ": ["ỏ", "e"], "ẽ": ["õ", "e"], "ẹ": ["ọ", "e"],
  "ỳ": ["ù", "y"], "ý": ["ú", "y"], "ỷ": ["ủ", "y"], "ỹ": ["ũ", "y"], "ỵ": ["ụ", "y"],
};

export function toNewToneStyle(text: string): string {
  return text
    .normalize("NFC")
    .replace(/([oO])([àáảãạ])(?![\p{L}])/gu, (_, o: string, v: string) => keepCase(o, TONES[v][0]) + TONES[v][1])
    .replace(/([oO])([èéẻẽẹ])(?![\p{L}])/gu, (_, o: string, v: string) => keepCase(o, TONES[v][0]) + TONES[v][1])
    .replace(/(?<![qQ])([uU])([ỳýỷỹỵ])(?![\p{L}])/gu, (_, u: string, v: string) => keepCase(u, TONES[v][0]) + TONES[v][1]);
}

function keepCase(original: string, replacement: string) {
  return original === original.toUpperCase() ? replacement.toUpperCase() : replacement;
}
