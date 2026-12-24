"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { notifyCatalogSearch } from "@/lib/useCatalogSearch";

/** Link thường (vd. menu "Khóa học" khi đang lọc) đổi URL qua Next, không có popstate: báo danh sách đọc lại. */
function Watcher() {
  const params = useSearchParams();
  useEffect(notifyCatalogSearch, [params]);
  return null;
}

// useSearchParams làm phần trong Suspense chỉ dựng ở trình duyệt: để riêng nó, danh sách vẫn có sẵn trong HTML.
export function CatalogSearchWatcher() {
  return (
    <Suspense fallback={null}>
      <Watcher />
    </Suspense>
  );
}
