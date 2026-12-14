/**
 * Link tới form liên hệ ở trang chủ. `askAbout` (vd. "chương trình Trại Hè 2027") được InquiryForm hiện
 * thành "Bạn đang hỏi về …" và gửi kèm trong nội dung; `concern` chọn sẵn mối quan tâm.
 */
export function contactHref({ askAbout, concern }: { askAbout?: string; concern?: string } = {}) {
  const params = new URLSearchParams();
  if (concern) params.set("quan-tam", concern);
  if (askAbout?.trim()) params.set("hoi-ve", askAbout.trim());
  const query = params.toString();
  return `/${query ? `?${query}` : ""}#lien-he`;
}

/** Tên khóa học để hiện trong form: thêm "khóa học" trừ khi tên đã bắt đầu bằng "Khóa". */
export function courseAskAbout(title?: string) {
  if (!title?.trim()) return undefined;
  return /^khóa/i.test(title.trim()) ? title.trim() : `khóa học ${title.trim()}`;
}
