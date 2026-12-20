"use client";

import { useSyncExternalStore } from "react";
import { vietnamYear } from "@/lib/vietnamYear";

const noSubscribe = () => () => {};

/**
 * Năm ở chân trang. Trang tĩnh (vd. /mission) được dựng sẵn một lần và giữ trong bộ nhớ đệm tới lần
 * deploy sau, nên năm in sẵn trong HTML có thể đã cũ sau giao thừa. `serverYear` là năm lúc dựng trang:
 * dùng khi hydrate để khớp HTML, sau đó React đổi sang năm hiện tại trên trình duyệt nếu khác.
 */
export function CurrentYear({ serverYear }: { serverYear: string }) {
  return <>{useSyncExternalStore(noSubscribe, vietnamYear, () => serverYear)}</>;
}
