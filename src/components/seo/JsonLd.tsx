/** Chèn dữ liệu có cấu trúc (schema.org) để công cụ tìm kiếm hiểu nội dung trang. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Viết mọi "<" thành chuỗi thoát \u003c (JSON vẫn hợp lệ) để dữ liệu chứa "</script>" không đóng thẻ sớm.
      // Phải viết hai dấu gạch ngược trong mã: "\u003c" một gạch chính là ký tự "<" nên không thoát gì.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
