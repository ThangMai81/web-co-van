/** Id của thẻ câu chuyện ở /stories, để trang khác dẫn thẳng tới (dùng ở cả máy chủ lẫn trình duyệt). */
export function storyAnchorId(id: string) {
  return `cau-chuyen-${id}`;
}
