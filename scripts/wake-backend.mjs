/**
 * Chạy trước `next build`: đánh thức back-end (Render gói miễn phí ngủ khi vắng khách, dậy mất ~1 phút) để trang chủ dựng
 * sẵn có đủ khối cảm nhận học viên. Không gọi được thì bỏ qua, không làm hỏng build: trang tự làm mới sau 5 phút.
 */
const base = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
if (base) {
  try {
    const res = await fetch(`${base}/health`, { signal: AbortSignal.timeout(90_000) });
    console.log(`[wake-backend] back-end trả lời ${res.status}`);
  } catch (error) {
    console.log(`[wake-backend] bỏ qua: ${error instanceof Error ? error.message : error}`);
  }
}
