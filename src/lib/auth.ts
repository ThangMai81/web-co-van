import { accountFetch, setAccountProxy, usesAccountProxy } from "./accountFetch";

export type StoredUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
};

export const USER_KEY = "user";
// Đánh dấu trong tab này: backend đã xác nhận "chưa đăng nhập" -> không hỏi lại ở mỗi trang.
// sessionStorage tự xóa khi đóng tab; đăng nhập (saveSession) cũng xóa dấu này.
const ANON_KEY = "auth:anon";

function setAnonymous(value: boolean) {
  try {
    if (value) sessionStorage.setItem(ANON_KEY, "1");
    else sessionStorage.removeItem(ANON_KEY);
  } catch {
    // Trình duyệt chặn sessionStorage -> vẫn chạy bình thường, chỉ là hỏi backend nhiều hơn.
  }
}

function isKnownAnonymous(): boolean {
  try {
    return sessionStorage.getItem(ANON_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveSession(user: StoredUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  setAnonymous(false);
  window.dispatchEvent(new Event("authchange"));
}

// FE và BE đang ở hai tên miền con của onrender.com (thuộc Public Suffix List) → cookie đăng nhập là cookie
// "bên thứ ba"; Safari/iPhone và trình duyệt chặn cookie bên thứ ba sẽ bỏ nó → vừa đăng nhập xong đã bị đăng xuất
// âm thầm. Sau khi đăng nhập, hỏi lại backend: nếu phiên không được giữ thì đăng nhập lại qua chính tên miền web
// (accountFetch.ts); vẫn không được mới báo rõ cho khách thay vì chuyển trang.
export const COOKIE_BLOCKED_MESSAGE =
  "Đăng nhập đúng nhưng trình duyệt đang chặn cookie nên không giữ được phiên (thường gặp trên Safari/iPhone). Hãy thử trình duyệt khác như Chrome, hoặc tắt chặn theo dõi chéo trang trong cài đặt Safari. Cần hỗ trợ: 0935 626 186.";

async function sessionWasKept(): Promise<boolean> {
  try {
    const res = await accountFetch("/auth/session", { cache: "no-store" });
    // Không chắc chắn (backend lỗi tạm thời) → coi như ổn, không chặn khách.
    if (!res.ok) return true;
    const data: { user: StoredUser | null } = await res.json();
    return !!data.user;
  } catch {
    return true;
  }
}

/** @param signInAgain gửi lại yêu cầu đăng nhập bằng accountFetch; chỉ gọi khi trình duyệt đã bỏ cookie */
export async function confirmLogin(user: StoredUser, signInAgain: () => Promise<Response>) {
  saveSession(user);
  if (await sessionWasKept()) return;
  if (!usesAccountProxy()) {
    setAccountProxy(true);
    try {
      if ((await signInAgain()).ok && (await sessionWasKept())) return;
    } catch {
      // Đường qua web lỗi -> báo như bên dưới.
    }
    setAccountProxy(false);
  }
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("authchange"));
  throw new Error(COOKIE_BLOCKED_MESSAGE);
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export async function clearSession() {
  localStorage.removeItem(USER_KEY);
  setAnonymous(true);
  window.dispatchEvent(new Event("authchange"));

  try {
    await accountFetch("/auth/logout", { method: "POST" });
  } catch {
    // bỏ qua, client đã tự xóa session rồi
  }
}

// Hỏi backend "tôi đang là ai" dựa theo cookie httpOnly, tự đồng bộ lại localStorage.
// Gọi hàm này lúc app khởi động để tự động đăng nhập nếu cookie vẫn còn hợp lệ,
// kể cả khi localStorage trống (xóa cache, đổi trình duyệt cùng máy, v.v.)
export async function hydrateSession(): Promise<StoredUser | null> {
  // Khách chưa đăng nhập và đã được backend xác nhận trong tab này -> khỏi gọi lại ở mỗi trang.
  if (!getStoredUser() && isKnownAnonymous()) return null;

  try {
    // /auth/session luôn trả 200 ({ user: null } khi chưa đăng nhập) nên không ghi lỗi 401 vào console.
    const res = await accountFetch("/auth/session");

    if (!res.ok) {
      // Backend đang khởi động, lỗi tạm thời (5xx) hoặc chưa có đường này -> giữ nguyên trạng thái hiện có, không đăng xuất oan
      return getStoredUser();
    }

    const data: { user: StoredUser | null } = await res.json();
    if (!data.user) {
      // Chưa đăng nhập, cookie hết hạn/không hợp lệ hoặc tài khoản không còn -> dọn sạch localStorage cho khớp trạng thái thật
      localStorage.removeItem(USER_KEY);
      setAnonymous(true);
      window.dispatchEvent(new Event("authchange"));
      return null;
    }

    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setAnonymous(false);
    window.dispatchEvent(new Event("authchange"));
    return data.user;
  } catch {
    // Lỗi mạng -> giữ nguyên trạng thái localStorage hiện có, không xóa vội
    return getStoredUser();
  }
}
