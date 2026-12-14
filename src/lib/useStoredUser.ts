"use client";

import { useMemo, useSyncExternalStore } from "react";
import { USER_KEY, type StoredUser } from "./auth";

function subscribe(onChange: () => void) {
  // authchange: đăng nhập/đăng xuất/xác nhận phiên trong tab này; storage: thay đổi từ tab khác.
  window.addEventListener("authchange", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("authchange", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw() {
  try {
    return localStorage.getItem(USER_KEY);
  } catch {
    return null;
  }
}

/**
 * Người dùng đã lưu trong localStorage, an toàn khi render trên server:
 * HTML từ server luôn là "chưa đăng nhập", client đổi sang người dùng thật sau hydrate
 * (đọc thẳng localStorage lúc render sẽ làm lệch HTML → React báo lỗi hydration và dựng lại cả cây).
 */
export function useStoredUser(): StoredUser | null {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as StoredUser;
    } catch {
      return null;
    }
  }, [raw]);
}
