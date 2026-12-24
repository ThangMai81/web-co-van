"use client";

import dynamic from "next/dynamic";
import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { holidayAt, type Holiday } from "@/lib/holiday";

// Tách riêng để ngoài dịp lễ khách không phải tải phần trang trí.
const loadLayer = () => import("./HolidayLayer").then((mod) => mod.HolidayLayer);
const HolidayLayer = dynamic(loadLayer, { ssr: false });

// Đang trong dịp thì tải ngay khi có JS, không đợi hydrate xong.
if (typeof window !== "undefined" && holidayAt(new Date())) loadLayer().catch(() => {});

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
  // Trang thật đã có thuộc tính này từ HOLIDAY_SCRIPT; ở đây cần cho bản xem trước ?dip=… và Strict Mode khi dev.
  useLayoutEffect(() => {
    if (holiday) document.documentElement.dataset.holiday = holiday.kind;
  }, [holiday]);

  return holiday ? <HolidayLayer key={raw} holiday={holiday} /> : null;
}
