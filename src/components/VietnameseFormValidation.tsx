"use client";

import { useEffect } from "react";

type FormField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function isFormField(target: EventTarget | null): target is FormField {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Câu báo lỗi tiếng Việt theo đúng lý do trình duyệt từ chối ô này. */
function vietnameseMessage(field: FormField): string {
  const v = field.validity;
  const type = field instanceof HTMLInputElement ? field.type : field.tagName.toLowerCase();

  if (v.valueMissing) {
    if (type === "checkbox") return "Vui lòng đánh dấu ô này để tiếp tục.";
    if (type === "radio") return "Vui lòng chọn một lựa chọn.";
    if (type === "select") return "Vui lòng chọn một mục trong danh sách.";
    if (type === "file") return "Vui lòng chọn tệp.";
    return "Vui lòng điền thông tin vào ô này.";
  }
  if (v.badInput) return type === "number" ? "Vui lòng nhập một số." : "Thông tin chưa hợp lệ.";
  if (v.typeMismatch) {
    if (type === "email") return "Email chưa đúng định dạng (ví dụ: ten@gmail.com).";
    if (type === "url") return "Đường dẫn chưa hợp lệ (ví dụ: https://…).";
    return "Thông tin chưa đúng định dạng.";
  }
  if (v.patternMismatch) return field.title || "Thông tin chưa đúng định dạng yêu cầu.";
  if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
    if (v.tooShort) return `Vui lòng nhập ít nhất ${field.minLength} ký tự (hiện có ${field.value.length}).`;
    if (v.tooLong) return `Vui lòng nhập tối đa ${field.maxLength} ký tự.`;
  }
  if (field instanceof HTMLInputElement) {
    if (v.rangeUnderflow) return `Giá trị nhỏ nhất là ${field.min}.`;
    if (v.rangeOverflow) return `Giá trị lớn nhất là ${field.max}.`;
    if (v.stepMismatch) return field.step && field.step !== "1" ? "Giá trị chưa hợp lệ." : "Vui lòng nhập số nguyên.";
  }
  return "Thông tin chưa hợp lệ.";
}

/**
 * Thông báo kiểm tra form có sẵn của trình duyệt (bong bóng "Please fill out this field." …) đi theo
 * ngôn ngữ của trình duyệt, nên khách dùng trình duyệt tiếng Anh thấy tiếng Anh giữa trang tiếng Việt.
 * Nghe sự kiện `invalid` cho mọi form trên site và thay bằng câu tiếng Việt; xóa ngay khi khách sửa ô
 * (không thì ô bị kẹt ở trạng thái lỗi). Không đổi quy tắc kiểm tra nào, chỉ đổi lời báo.
 */
export function VietnameseFormValidation() {
  useEffect(() => {
    const onInvalid = (event: Event) => {
      const field = event.target;
      if (!isFormField(field)) return;
      field.setCustomValidity("");
      if (!field.validity.valid) field.setCustomValidity(vietnameseMessage(field));
    };
    const clear = (field: FormField) => {
      if (field.validity.customError) field.setCustomValidity("");
    };
    const onEdit = (event: Event) => {
      const field = event.target;
      if (!isFormField(field)) return;
      // Chọn radio khác chỉ phát `change` trên radio mới: xóa lỗi cho cả nhóm.
      if (field instanceof HTMLInputElement && field.type === "radio" && field.name) {
        const scope = field.form ?? document;
        scope.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(field.name)}"]`).forEach(clear);
        return;
      }
      clear(field);
    };
    // Bấm nút gửi (cả Enter trong ô nhập, vốn bấm hộ nút gửi mặc định): xóa lời báo cũ TRƯỚC khi trình duyệt
    // kiểm tra lại, phòng ô đã được sửa bằng code mà không phát sự kiện input.
    const onSubmitClick = (event: Event) => {
      const button = event.target instanceof Element ? event.target.closest("button, input") : null;
      if (!(button instanceof HTMLButtonElement || button instanceof HTMLInputElement)) return;
      if (button.type !== "submit" || !button.form) return;
      for (const element of Array.from(button.form.elements)) if (isFormField(element)) clear(element);
    };

    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", onEdit, true);
    document.addEventListener("change", onEdit, true);
    document.addEventListener("click", onSubmitClick, true);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", onEdit, true);
      document.removeEventListener("change", onEdit, true);
      document.removeEventListener("click", onSubmitClick, true);
    };
  }, []);

  return null;
}
