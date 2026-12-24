// FE và BE ở hai tên miền khác nhau nên cookie đăng nhập là cookie "bên thứ ba"; Safari/iPhone bỏ nó. Khi phát hiện bị bỏ
// (xem confirmLogin trong auth.ts), trình duyệt đó chuyển sang gọi qua chính tên miền này (rewrites trong next.config.ts).
// Chỉ dùng khi cần: back-end giới hạn số lần thử theo IP, mà mọi yêu cầu đi đường này đều mang IP của máy chủ web.
export const ACCOUNT_PROXY = "/tai-khoan-api";
const PROXY_KEY = "auth:qua-web";

export function usesAccountProxy(): boolean {
  try {
    return localStorage.getItem(PROXY_KEY) === "1";
  } catch {
    return false;
  }
}

export function setAccountProxy(value: boolean) {
  try {
    if (value) localStorage.setItem(PROXY_KEY, "1");
    else localStorage.removeItem(PROXY_KEY);
  } catch {
    // Trình duyệt chặn localStorage -> vẫn gọi thẳng back-end như cũ.
  }
}

/** fetch tới back-end kèm cookie đăng nhập. Đường dẫn mới cần cookie thì thêm vào rewrites trong next.config.ts. */
export function accountFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const base = usesAccountProxy() ? ACCOUNT_PROXY : process.env.NEXT_PUBLIC_API_URL;
  return fetch(`${base}${path}`, { ...init, credentials: "include" });
}
