import { closeSync, openSync, readSync } from "node:fs";

export type ImageSize = { width: number; height: number };

/**
 * Đọc kích thước ảnh JPEG / PNG / WebP từ phần đầu file, không giải mã ảnh và không cần thư viện.
 * Dùng cho og:image:width/height (Facebook hiện ảnh ngay ở lần chia sẻ đầu khi biết kích thước).
 * Không đọc được (file thiếu, định dạng lạ, hỏng) → null.
 */
export function readImageSize(file: string): ImageSize | null {
  let fd: number | null = null;
  try {
    fd = openSync(file, "r");
    const head = Buffer.alloc(32);
    if (readSync(fd, head, 0, 32, 0) < 30) return null;

    // PNG: chữ ký 8 byte, rồi khối IHDR — rộng/cao (big-endian) ở byte 16–23.
    if (head.readUInt32BE(0) === 0x89504e47) {
      return valid({ width: head.readUInt32BE(16), height: head.readUInt32BE(20) });
    }

    // WebP: "RIFF" ···· "WEBP" + khối VP8X / VP8 (lossy) / VP8L (lossless).
    if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") {
      const chunk = head.toString("ascii", 12, 16);
      if (chunk === "VP8X") return valid({ width: 1 + head.readUIntLE(24, 3), height: 1 + head.readUIntLE(27, 3) });
      if (chunk === "VP8 ") return valid({ width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff });
      if (chunk === "VP8L") {
        const bits = head.readUInt32LE(21);
        return valid({ width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 });
      }
      return null;
    }

    // JPEG: đi qua từng segment (bỏ qua EXIF/ICC dù lớn) tới khung SOFn chứa cao/rộng.
    if (head[0] === 0xff && head[1] === 0xd8) {
      const seg = Buffer.alloc(9);
      let pos = 2;
      for (let guard = 0; guard < 1000; guard++) {
        if (readSync(fd, seg, 0, 9, pos) < 4 || seg[0] !== 0xff) return null;
        const marker = seg[1];
        if (marker === 0xff) {
          pos += 1; // byte đệm giữa các marker
          continue;
        }
        if (marker === 0xda || marker === 0xd9) return null; // tới dữ liệu ảnh / hết file mà chưa thấy SOF
        const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (isSof) return valid({ height: seg.readUInt16BE(5), width: seg.readUInt16BE(7) });
        pos += 2 + seg.readUInt16BE(2);
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== null) closeSync(fd);
  }
}

function valid(size: ImageSize): ImageSize | null {
  return size.width > 0 && size.height > 0 ? size : null;
}
