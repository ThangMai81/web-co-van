"use client";

import dynamic from "next/dynamic";
import { useMemo, useSyncExternalStore } from "react";
import { holidayAt, type Holiday } from "@/lib/holiday";

// Tách riêng để ngoài dịp lễ khách không phải tải phần trang trí.
const HolidayLayer = dynamic(() => import("./HolidayLayer").then((mod) => mod.HolidayLayer), { ssr: false });

const subscribe = () => () => {};

function readHoliday(): string {
  let holiday = holidayAt(new Date());
  // Chỉ khi chạy ở máy: xem trước bằng ?dip=giang-sinh hoặc ?dip=cuoi-nam.
  if (process.env.NODE_ENV !== "production") {
    const kind = new URLSearchParams(window.location.search).get("dip");
    if (kind === "giang-sinh" || kind === "cuoi-nam") {
      holiday = { kind, year: holiday?.year ?? new Date().getFullYear() };
    }
  }
  return holiday ? JSON.stringify(holiday) : "";
}

/** Trang được dựng sẵn từ trước nên server không biết "hôm nay": xét ngày ở trình duyệt, sau khi hydrate. */
export function HolidaySeason() {
  const raw = useSyncExternalStore(subscribe, readHoliday, () => "");
  const holiday = useMemo(() => (raw ? (JSON.parse(raw) as Holiday) : null), [raw]);
  return holiday ? <HolidayLayer key={raw} holiday={holiday} /> : null;
}
