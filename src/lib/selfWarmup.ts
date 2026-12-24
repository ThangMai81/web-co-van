import { getCachedApiJson } from "./apiCache";

// Sau khi khởi động một lúc, tự gọi vài đường dẫn của chính mình để nạp sẵn code và dữ liệu các trang.
// Phải chờ: lúc vừa khởi động thường có khách đang đợi (máy Render Free thức dậy vì có người vào), mà CPU chỉ ~0,1 nhân.
// Đo trên Render 24/12/2026: chạy ngay sau 1 giây thì ảnh đầu tiên của khách có lần mất 6,2 giây, vì phải giành CPU.
// Vì vậy chờ 20 giây rồi gọi lần lượt, nghỉ giữa hai lượt.

// Ảnh đầu tiên sau khi khởi động mất ~4 giây vì Next khởi tạo kho ảnh đã nén (các ảnh sau ~0,2 giây). Việc này khách nào
// cũng phải chờ, nên gọi một ảnh nhỏ ngay để nó bắt đầu sớm hơn, trong lúc khách còn đang tải HTML.
const FIRST_IMAGE = "/_next/image?url=%2Fimages%2FSunshine_brand_without_slogan.png&w=96&q=75";
const FIRST_IMAGE_DELAY_MS = 200;
const START_DELAY_MS = 20_000;
const PAUSE_MS = 500;
const MAX_DETAILS = 12;
const PATHS = [
  "/",
  "/programs",
  "/gallery",
  "/courses",
  "/coaching",
  "/stories",
  "/hanh-trinh-2026",
];

/**
 * Trang chi tiết: lượt mở đầu sau khi khởi động mất 0,9–2,2 giây, đã làm nóng thì 0,4–0,6 giây (đo xen kẽ trên Render
 * 24/12/2026). `listPath` trùng với backendWarmup nên dùng chung một lượt gọi, và chờ được back-end thức dậy.
 */
async function detailPaths(listPath: string, prefix: string): Promise<string[]> {
  try {
    const json = (await getCachedApiJson(listPath)) as { data?: { slug?: unknown }[] } | null;
    if (!Array.isArray(json?.data)) return [];
    return json.data
      .map((item) => item?.slug)
      .filter((slug): slug is string => typeof slug === "string" && slug.length > 0)
      .slice(0, MAX_DETAILS)
      .map((slug) => `${prefix}/${encodeURIComponent(slug)}`);
  } catch {
    return [];
  }
}

async function warmPath(url: string) {
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: { accept: "image/webp,text/html" },
      signal: AbortSignal.timeout(30_000),
    });
    await res.arrayBuffer();
  } catch {
    // Chỉ để tăng tốc: lỗi thì bỏ qua, khách vào sẽ khởi tạo như trước.
  }
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
}

async function warmSelf(base: string) {
  for (const path of PATHS) await warmPath(base + path);
  for (const path of await detailPaths("/api/programs?", "/programs")) await warmPath(base + path);
  for (const path of await detailPaths("/api/courses?", "/courses")) await warmPath(base + path);
  for (const path of await detailPaths("/api/coaches", "/coaching")) await warmPath(base + path);
}

export function startSelfWarmup() {
  const port = process.env.PORT;
  if (!port) return;
  // register() phải chạy xong thì máy chủ mới nhận yêu cầu, nên hẹn giờ chứ không chờ ở đây.
  const base = `http://127.0.0.1:${port}`;
  setTimeout(() => void warmPath(base + FIRST_IMAGE), FIRST_IMAGE_DELAY_MS).unref?.();
  setTimeout(() => void warmSelf(base), START_DELAY_MS).unref?.();
}
