"use client";

import { useEffect, useSyncExternalStore } from "react";

const CHANGE_EVENT = "catalog:search";

/** Báo cho danh sách đọc lại bộ lọc từ URL (sau khi URL đổi mà không có popstate). */
export function notifyCatalogSearch() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Đổi bộ lọc tại chỗ: chỉ đổi URL (Next vẫn nhận biết), không gọi máy chủ. Link có #mục thì cuộn tới mục. */
export function pushCatalogUrl(href: string) {
  window.history.pushState(null, "", href);
  notifyCatalogSearch();
  const { hash } = window.location;
  if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
}

/** Dùng cho onNavigate của <Link>: mở thẻ mới, Ctrl+bấm vẫn đi theo href như thường. */
export function catalogNavigate(href: string) {
  return (event: { preventDefault: () => void }) => {
    event.preventDefault();
    pushCatalogUrl(href);
  };
}

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Phần ?… của URL khi đang ở `path`. HTML dựng sẵn (và lúc đang chuyển sang trang khác) là không bộ lọc. */
export function useCatalogSearch(path: string) {
  const search = useSyncExternalStore(
    subscribe,
    () => (window.location.pathname === path ? window.location.search : ""),
    () => "",
  );
  useEffect(() => {
    // Đã vẽ đúng bộ lọc của URL: hiện lại danh sách (xem CATALOG_FILTER_SCRIPT).
    if (search === window.location.search) delete document.documentElement.dataset.dangLoc;
  }, [search]);
  return search;
}

/** Tiêu đề tab theo bộ lọc. Next gắn lại tiêu đề chung của trang dựng sẵn khi hydrate xong, nên phải canh để đặt lại. */
export function useCatalogTitle(path: string, title: string) {
  useEffect(() => {
    const full = `${title} — Sunshine Center`;
    const apply = () => {
      if (window.location.pathname === path && document.title !== full) document.title = full;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [path, title]);
}
