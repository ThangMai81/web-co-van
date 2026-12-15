import type { FormEvent } from "react";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isControl(target: EventTarget | null): target is Control {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Thông báo lỗi tiếng Việt thay cho câu mặc định của trình duyệt (máy cài tiếng Anh hiện "Please fill out this field."). */
function viMessage(el: Control): string {
  const v = el.validity;
  const isChoice = el instanceof HTMLSelectElement || (el instanceof HTMLInputElement && (el.type === "radio" || el.type === "checkbox"));
  if (v.valueMissing) return isChoice ? "Vui lòng chọn một mục." : "Vui lòng điền mục này.";
  if (v.typeMismatch && el instanceof HTMLInputElement && el.type === "email")
    return "Email chưa đúng định dạng (ví dụ: ban@email.com).";
  if (v.patternMismatch) return el.title || "Thông tin chưa đúng định dạng.";
  if (v.tooShort && "minLength" in el) return `Cần ít nhất ${el.minLength} ký tự.`;
  if (v.badInput) return "Vui lòng nhập số.";
  if ((v.rangeUnderflow || v.rangeOverflow) && el instanceof HTMLInputElement) {
    if (el.type === "date") return v.rangeUnderflow ? "Ngày này đã quá sớm, vui lòng chọn ngày muộn hơn." : "Ngày này quá xa, vui lòng chọn ngày sớm hơn.";
    if (el.min && el.max) return `Vui lòng nhập số từ ${el.min} đến ${el.max}.`;
  }
  if (v.stepMismatch) return "Vui lòng nhập số nguyên.";
  return "";
}

/**
 * Gắn vào <form {...viValidationProps}>: đổi câu báo lỗi của trình duyệt sang tiếng Việt.
 * Câu riêng chỉ đặt lúc ô bị báo lỗi và được xóa ngay khi khách sửa, nên không chặn nhầm lần gửi sau.
 */
export const viValidationProps = {
  onInvalidCapture(event: FormEvent<HTMLFormElement>) {
    const el = event.target;
    if (!isControl(el)) return;
    el.setCustomValidity("");
    if (el.validity.valid) return;
    const message = viMessage(el);
    if (message) el.setCustomValidity(message);
  },
  onInputCapture(event: FormEvent<HTMLFormElement>) {
    const el = event.target;
    if (isControl(el)) el.setCustomValidity("");
  },
  onChangeCapture(event: FormEvent<HTMLFormElement>) {
    const el = event.target;
    if (isControl(el)) el.setCustomValidity("");
  },
};
