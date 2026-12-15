// Kiểm tra trên form khớp với back-end (inquiry.controller.js), để khách thấy lỗi ngay thay vì sau khi gửi.

/** Chỉ số, +, ( ), dấu cách, dấu chấm, gạch ngang — và có 8–15 chữ số (chặn chuỗi toàn dấu như "--------"). */
export const PHONE_PATTERN = String.raw`(?=(?:\D*\d){8,15}\D*$)[0-9+\(\)\s.\-]{8,30}`;
export const PHONE_TITLE = "Số điện thoại cần 8–15 chữ số (có thể có +, dấu cách, dấu chấm hoặc gạch ngang).";

/** Họ tên không được chỉ toàn dấu cách. */
export const NAME_PATTERN = String.raw`.*\S.*`;
export const NAME_TITLE = "Vui lòng nhập họ và tên.";
