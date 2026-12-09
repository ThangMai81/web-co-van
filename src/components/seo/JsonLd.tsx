/** Chèn dữ liệu có cấu trúc (schema.org) để công cụ tìm kiếm hiểu nội dung trang. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify không tạo thẻ HTML; thay "<" để không thể đóng thẻ script sớm.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}
