// Khách quen vào đúng lúc máy chủ Render đang ngủ (gói miễn phí) sẽ gặp trang chờ màu đen của Render. Tệp này thay trang đó
// bằng /dang-mo-cua.html, trang chờ mang thương hiệu, tự vào web khi máy chủ dậy. Mất mạng cũng hiện trang này.
// KHÔNG lưu trang hay ảnh nào khác của web, nên không bao giờ hiện nội dung cũ.
// Muốn gỡ hẳn: thay toàn bộ tệp này bằng `self.registration.unregister()` rồi deploy (đừng chỉ xóa tệp).
const CACHE = "trang-cho-v1"; // đổi số khi sửa dang-mo-cua.html
const WAIT_PAGE = "/dang-mo-cua.html";

self.addEventListener("install", (event) => {
  // Trình duyệt mới: mọi thứ không phải mở trang (ảnh, video, JS) đi thẳng ra mạng, không qua tệp này.
  if (event.addRoutes) {
    event.waitUntil(
      event.addRoutes({ condition: { not: { requestMode: "navigate" } }, source: "network" }).catch(() => {}),
    );
  }
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(WAIT_PAGE, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
      // Gửi yêu cầu mở trang ngay, không chờ tệp này khởi động: khách quen không bị chậm đi.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

const waitPage = async (fallback) => (await caches.match(WAIT_PAGE)) ?? fallback;

async function open(event) {
  let response;
  try {
    response = (await event.preloadResponse) ?? (await fetch(event.request));
  } catch {
    return waitPage(Response.error());
  }
  // 502, 503, 504: máy chủ đang ngủ, đang khởi động hoặc quá tải. Các lỗi khác là trang của web, giữ nguyên.
  return response.status >= 502 && response.status <= 504 ? waitPage(response) : response;
}

self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate" && event.request.method === "GET") event.respondWith(open(event));
});
