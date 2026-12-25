/**
 * Mỗi phim trong /public/videos có thêm bản "-540.mp4" (960×540) cho điện thoại, nhẹ hơn bản thường nhiều.
 * Thêm hoặc thay phim thì phải tạo lại cả bản này:
 * ffmpeg -i phim.mp4 -vf scale=960:540:flags=lanczos -c:v libx264 -preset slow -crf 29 -c:a aac -b:a 96k -movflags +faststart phim-540.mp4
 */
const phoneVideoSrc = (src: string) => src.replace(/\.mp4(?=\?|$)/, "-540.mp4");

/** Điện thoại cầm dọc hoặc xoay ngang. Chỉ gọi ở trình duyệt. */
export const isPhoneScreen = () =>
  window.matchMedia("(max-width: 640px), (max-height: 500px) and (pointer: coarse)").matches;

/** Bản phim hợp với màn hình đang xem. Chỉ gọi ở trình duyệt, lúc sắp phát. */
export const videoSrcForScreen = (src: string) => (isPhoneScreen() ? phoneVideoSrc(src) : src);
