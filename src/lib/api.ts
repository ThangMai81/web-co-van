import { accountFetch } from "./accountFetch";
import { clearSession } from "./auth";

export async function apiFetch(path: string, options: RequestInit = {}) {
  const res = await accountFetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (res.status === 401) {
    await clearSession(); // cookie hết hạn hoặc chưa đăng nhập -> dọn session phía client
  }

  return res;
}
