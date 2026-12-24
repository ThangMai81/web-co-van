import { getCachedApiJson } from "./apiCache";

// Sau khi khởi động một lúc, tự gọi vài đường dẫn của chính mình để nạp sẵn code và dữ liệu các trang.
// Phải chờ: lúc vừa khởi động thường có khách đang đợi (máy Render Free thức dậy vì có người vào), mà CPU chỉ ~0,1 nhân.
// Đo trên Render 24/12/2026: chạy ngay sau 1 giây thì ảnh đầu tiên của khách có lần mất 6,2 giây, vì phải giành CPU.
// Vì vậy chờ 20 giây rồi gọi lần lượt, nghỉ giữa hai lượt.

const START_DELAY_MS = 20_000;
const PAUSE_MS = 500;
const MAX_PROGRAMS = 12;
const PATHS = [
  "/_next/image?url=%2Fimages%2FSunshine_brand_without_slogan.png&w=96&q=75",
  "/",
  "/programs",
  "/gallery",
  "/courses",
  "/coaching",
];

/** Trang chi tiết các chương trình: lượt mở đầu sau khi khởi động mất khoảng 4 giây (đo trên Render 24/12/2026), các lượt sau dưới 1,5 giây. */
async function programPaths(): Promise<string[]> {
  try {
    // Cùng đường dẫn với backendWarmup nên dùng chung một lượt gọi, và chờ được back-end thức dậy.
    const json = (await getCachedApiJson("/api/programs?")) as { data?: { slug?: unknown }[] } | null;
    if (!Array.isArray(json?.data)) return [];
    return json.data
      .map((program) => program?.slug)
      .filter((slug): slug is string => typeof slug === "string" && slug.length > 0)
      .slice(0, MAX_PROGRAMS)
      .map((slug) => `/programs/${encodeURIComponent(slug)}`);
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
  for (const path of await programPaths()) await warmPath(base + path);
}

export function startSelfWarmup() {
  const port = process.env.PORT;
  if (!port) return;
  // register() phải chạy xong thì máy chủ mới nhận yêu cầu, nên hẹn giờ chứ không chờ ở đây.
  setTimeout(() => void warmSelf(`http://127.0.0.1:${port}`), START_DELAY_MS).unref?.();
}
