/** Dịp lễ có giao diện riêng. Tự bật theo ngày ở Việt Nam, hết dịp trả về null (giao diện thường). */
export type HolidayKind = "giang-sinh" | "cuoi-nam";
export type Holiday = {
  kind: HolidayKind;
  /** Năm vừa đi qua: 1/1/2027 vẫn thuộc dịp cuối năm 2026. */
  year: number;
};

/** Giáng sinh: 20/12–26/12. Cuối năm: 27/12–2/1. */
export function holidayAt(date: Date): Holiday | null {
  // en-CA cho ra dạng "2026-12-24".
  const [year, month, day] = date
    .toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" })
    .split("-")
    .map(Number);
  if (month === 12 && day >= 20 && day <= 26) return { kind: "giang-sinh", year };
  if (month === 12 && day >= 27) return { kind: "cuoi-nam", year };
  if (month === 1 && day <= 2) return { kind: "cuoi-nam", year: year - 1 };
  return null;
}

/**
 * Bản rút gọn của holidayAt chạy trong <head>, trước khi có React, để đèn và mũ Noel hiện ngay. Sửa ngày ở holidayAt thì
 * sửa cả ở đây. Việt Nam luôn là UTC+7 (252e5 ms), không có giờ mùa hè.
 */
export const HOLIDAY_SCRIPT =
  '(function(){var d=new Date(Date.now()+252e5),m=d.getUTCMonth()+1,n=d.getUTCDate(),k=m===12&&n>=20?(n<=26?"giang-sinh":"cuoi-nam"):m===1&&n<=2?"cuoi-nam":"";if(k)document.documentElement.dataset.holiday=k})()';

const readFlag = (key: string) => {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

const writeFlag = (key: string) => {
  try {
    localStorage.setItem(key, "1");
  } catch {
    // Trình duyệt chặn localStorage: lần sau vào sẽ hiện lại, không ảnh hưởng gì khác.
  }
};

/** Dấu "đã xem/đã tắt" riêng cho từng dịp từng năm, vd. "le-hoi:giang-sinh-2026:loi-chuc". */
export function holidayFlag(holiday: Holiday, name: string) {
  const key = `le-hoi:${holiday.kind}-${holiday.year}:${name}`;
  return { read: () => readFlag(key), write: () => writeFlag(key) };
}
