/**
 * Điện thoại màn hình 3x: xin ảnh gấp 2 thay vì gấp 3 khung hình. Mắt thường gần như không phân biệt được mà ảnh nhẹ hơn
 * nhiều. Màn hình khác và khung xem ảnh lớn không đổi; trình duyệt không hiểu `min-resolution` thì dùng `sizes` như cũ.
 *
 * @param boxVw bề ngang khung ảnh trên điện thoại, tính theo % màn hình
 * @param sizes khai báo cho mọi trường hợp còn lại
 */
export function phoneDensityCap(boxVw: number, sizes: string): string {
  // Viết trong calc(): next/image đọc số "vw" đứng riêng để bỏ bớt cỡ ảnh nhỏ, làm máy tính mất cỡ vừa khung.
  return `(max-width: 640px) and (min-resolution: 2.5dppx) calc(${Math.floor((boxVw * 2) / 3)}vw), ${sizes}`;
}
