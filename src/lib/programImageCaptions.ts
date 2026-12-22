/**
 * Mô tả ngắn cho ảnh thư viện chương trình (dùng làm alt và nhãn nút phóng to), viết theo đúng nội dung ảnh
 * đã xem. Ảnh chưa có mô tả thì component dùng nhãn chung "<chương trình> — ảnh N".
 */
const CAPTIONS: Record<string, string> = {
  // Ảnh bìa (đầu trang chương trình)
  "fansipan-doan-dong-co-cover-4x3.jpg": "Cả đoàn áo vàng chụp ảnh chung trên đồng cỏ hoa, phía sau là dãy núi Fansipan",
  "kinabalu-doan-dinh-cover-4x3.jpg": "Đoàn Sunshine Center trên đỉnh núi Kinabalu, phía dưới là biển mây",
  "off-chua-lanh-tam-suoi-cover-4x3.jpg": "Các thành viên đắm mình trong dòng suối mát trong chuyến Off chữa lành",
  "trai-he-thieu-nhi-cover-4x3.jpg": "Các bạn nhỏ và đội ngũ trại hè chụp ảnh chung trước phông trại",
  "workshop-online-zoom-speakers-cover-4x3.jpg": "Diễn giả và học viên trên màn hình Zoom của buổi workshop trực tuyến",
  // Ảnh thư viện
  "fansipan-t12-thac-tinh-yeu-cover-4x3.jpg": "Cả nhóm mặc trang phục dân tộc chụp ảnh trước thác Tình Yêu, Sa Pa",
  "fansipan-t12-thac-tinh-yeu-card-2x1.jpg": "Cả nhóm mặc trang phục dân tộc chụp ảnh trước thác Tình Yêu, Sa Pa",
  "fansipan-t12-cat-cat-bac-thang-gallery-4x3.jpg": "Các học viên trong trang phục dân tộc ngồi cười nói trên bậc thang gỗ ở bản Cát Cát",
  "fansipan-t12-dinh-ca-doan-gallery-4x3.jpg": "Cả đoàn đứng nghiêm dự lễ thượng cờ trên đỉnh Fansipan, phía sau là biển mây",
  "fansipan-t12-gala-san-khau-gallery-4x3.jpg": "Các thành viên vẫy tay chào trên sân khấu đêm Gala Fansipan",
  "fansipan-t12-gala-banh-kem-gallery-4x3.jpg": "Cả nhóm cầm hoa, cười rạng rỡ quanh chiếc bánh kem trong đêm Gala Fansipan",
  "fansipan-coach-yen-gallery-4x3.jpg": "Coach Yến tạo hình trái tim giữa núi rừng trên hành trình chinh phục Fansipan",
  "fansipan-doan-chum-tay-gallery-4x3.jpg": "Cả đoàn chụm tay tiếp sức cho nhau trước khi leo Fansipan",
  "fansipan-doan-nghi-rung-gallery-4x3.jpg": "Đoàn ngồi nghỉ trên thân cây đổ giữa rừng trên đường lên Fansipan",
  "fansipan-hoc-vien-tren-song-nui-gallery-4x3.jpg": "Một học viên chắp tay giữa sống núi mờ sương trên Fansipan",
  "kinabalu-t7-thanh-duong-trai-tim-gallery-4x3.jpg": "Cả đoàn vòng tay tạo hình trái tim trước thánh đường mái vòm xanh ở Kota Kinabalu",
  "kinabalu-doan-san-bay-gallery-4x3.jpg": "Cả đoàn mặc áo đồng phục chụp ảnh chung tại sân bay trong chuyến đi Kinabalu",
  "kinabalu-nghi-tren-da-gallery-4x3.jpg": "Thành viên đoàn ngồi nghỉ trên tảng đá lớn trên đường leo Kinabalu",
  "kinabalu-vuot-vach-da-gallery-4x3.jpg": "Thành viên đoàn giơ cao gậy leo núi trên vách đá gần đỉnh Kinabalu, phía xa là biển mây",
  "off-chua-lanh-cheo-sup-gallery-4x3.jpg": "Nhóm học viên chèo ván SUP trên biển, giơ tay chào",
  "off-chua-lanh-doan-bai-bien-gallery-4x3.jpg": "Cả đoàn cầm mái chèo đứng sau ván SUP trên bãi biển",
  "off-chua-lanh-vong-tron-chia-se-gallery-4x3.jpg": "Các học viên ngồi quây quần bên nhau trong buổi chia sẻ",
  "off-chua-lanh-doan-suoi-cover-4x3.jpg": "Cả đoàn áo vàng đứng giữa dòng suối, giơ tay vui vẻ",
  "trai-he-co-yen-bien-may-gallery-4x3.jpg": "Cô Yến mỉm cười giữa rừng, phía sau là biển mây",
  "trai-he-co-yen-cung-cac-ban-gallery-4x3.jpg": "Cô Yến chụp ảnh cùng các bạn nhỏ trên đường rừng ở trại hè",
  "trai-he-nhom-vuot-rung-gallery-4x3.jpg": "Các bạn nhỏ vượt dốc trong rừng, vẫy tay vui vẻ",
  "trai-he-tro-choi-doan-doi-gallery-4x3.jpg": "Các bạn nhỏ tham gia trò chơi đồng đội ở trại hè",
  "workshop-online-zoom-participants-a-gallery-4x3.jpg": "Màn hình Zoom với các học viên tham gia workshop trực tuyến",
  "workshop-online-zoom-participants-b-gallery-4x3.jpg": "Màn hình Zoom với các học viên tham gia workshop trực tuyến",
  "workshop-online-zoom-participants-c-gallery-4x3.jpg": "Màn hình Zoom với các học viên tham gia workshop trực tuyến",
};

export function programImageCaption(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  const file = src.split("?")[0].split("/").pop();
  return file ? CAPTIONS[file] : undefined;
}
