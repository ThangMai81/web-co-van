/**
 * Chạy ngay sau `next build`: bật thử bản build, mở các trang chính và gọi trước mọi ảnh /_next/image của chúng, để ảnh
 * đã nén nằm sẵn trong .next/cache/images khi deploy.
 *
 * Vì sao: máy Render gói miễn phí chỉ có ~0,1 CPU. Không làm trước thì sau mỗi lần deploy (hoặc ngủ dậy, ổ đĩa bị xóa về
 * lúc deploy) khách đầu tiên phải chờ máy nén từng ảnh, và mọi tệp khác cũng nghẽn theo — đo 24/12/2026: mở /gallery xong
 * thì trang kế tiếp mất hơn 20 giây.
 *
 * Bước này chỉ để tăng tốc: hết giờ hay gặp lỗi thì bỏ qua, không làm hỏng build.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";

const PORT = Number(process.env.WARM_IMAGES_PORT ?? 3987);
const BASE = `http://127.0.0.1:${PORT}`;
const BUDGET_MS = Number(process.env.WARM_IMAGES_BUDGET_MS ?? 200_000);
// Trang đông khách làm trước; các trang còn lại lấy từ sitemap (gồm trang chi tiết mới thêm sau này).
const PAGES = [
  "/",
  "/programs",
  "/gallery",
  "/coaching",
  "/courses",
  "/mission",
  "/stories",
  "/programs/chinh-phuc-fansipan-thang-12-2026",
  "/programs/chinh-phuc-fansipan-noc-nha-dong-duong",
  "/programs/kinabalu-gap-go-chinh-minh",
];
// Cỡ điện thoại và máy tính hay dùng làm trước, phòng khi hết giờ.
const WIDTH_ORDER = [512, 640, 750, 828, 384, 1080, 1200, 1920, 256, 128, 96, 64, 48, 32];

const startedAt = Date.now();
const timeLeft = () => BUDGET_MS - (Date.now() - startedAt);

async function get(path, timeoutMs) {
  return fetch(BASE + path, {
    headers: { accept: "image/webp,*/*" },
    signal: AbortSignal.timeout(Math.max(1, Math.min(timeoutMs, timeLeft()))),
  });
}

async function waitUntilReady() {
  while (timeLeft() > 0) {
    try {
      if ((await get("/robots.txt", 2_000)).ok) return;
    } catch {
      // Máy chủ chưa mở cổng.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error("máy chủ thử không khởi động kịp");
}

/** Mọi trang trong sitemap. Không đọc được thì chỉ làm các trang viết sẵn ở trên. */
async function sitemapPages() {
  try {
    const xml = await (await get("/sitemap.xml", 15_000)).text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  } catch {
    return [];
  }
}

/** Đường dẫn ảnh trong HTML và trong dữ liệu RSC (có \\ và &amp;): ảnh trong /public và ảnh bìa video YouTube. */
async function imageUrls(page) {
  try {
    const html = (await (await get(page, 15_000)).text()).replaceAll("&amp;", "&").replaceAll("\\u0026", "&");
    return html.match(/\/_next\/image\?url=(?:%2Fimages%2F|https%3A%2F%2Fi\.ytimg\.com%2F)[^"'\s,\\]+/g) ?? [];
  } catch {
    console.log(`[warm-images] bỏ qua ${page} (không mở được)`);
    return [];
  }
}

const widthRank = (url) => WIDTH_ORDER.indexOf(Number(/[?&]w=(\d+)/.exec(url)?.[1]));

async function warm() {
  await waitUntilReady();
  const found = new Set();
  for (const page of new Set([...PAGES, ...(await sitemapPages())])) {
    for (const url of await imageUrls(page)) found.add(url);
  }
  const queue = [...found].filter((url) => widthRank(url) >= 0).sort((a, b) => widthRank(a) - widthRank(b));
  const total = queue.length;
  let done = 0;
  await Promise.all(
    Array.from({ length: Math.min(8, Math.max(2, availableParallelism())) }, async () => {
      while (queue.length > 0 && timeLeft() > 0) {
        try {
          const res = await get(queue.shift(), 30_000);
          await res.arrayBuffer();
          if (res.ok) done += 1;
        } catch {
          // Một ảnh lỗi thì thôi, máy chủ thật sẽ tự nén khi cần.
        }
      }
    }),
  );
  console.log(`[warm-images] ${done}/${total} ảnh trong ${Math.round((Date.now() - startedAt) / 1000)} giây`);
}

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], { stdio: "ignore" });
server.on("error", () => {});
try {
  await warm();
} catch (error) {
  console.log(`[warm-images] bỏ qua: ${error instanceof Error ? error.message : error}`);
} finally {
  server.kill();
}
process.exit(0);
