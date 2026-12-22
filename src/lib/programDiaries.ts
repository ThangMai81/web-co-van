/**
 * "Nhật ký hành trình" cho chương trình đã diễn ra (theo slug).
 * Nguồn: ảnh/video trên Drive Sunshine Center (thư mục chuyến đi, ảnh nhiếp ảnh chặng leo "Fansipan/Máy 1" và "Fansipan/Không Logo", video Highlight 12.12, ảnh hội trường "Ảnh tại hội trường", clip bình minh trên đỉnh),
 * biểu mẫu thông tin đoàn (chỉ đếm số người), phiếu khảo sát sau chuyến đi (chỉ số liệu tổng hợp, không trích lời ai)
 * và bảng lịch 21 buổi Zoom sau chuyến đi. Không thêm chi tiết nào ngoài các nguồn đó.
 */
export type DiaryStat = { value: string; label: string };
export type DiaryImage = { src: string; alt: string };
export type DiaryChapter = { label: string; title: string; text: string; images: DiaryImage[] };
export type ProgramDiary = { intro: string; stats: DiaryStat[]; chapters: DiaryChapter[] };

const T12 = "/images/programs/community/fansipan-t12-";

export const PROGRAM_DIARIES: Record<string, ProgramDiary> = {
  "chinh-phuc-fansipan-thang-12-2026": {
    intro: "Từ tối 09/12 đến sáng 14/12/2026: những ngày cùng nhau ở Sa Pa, lên đỉnh Fansipan và trở về với nhiều câu chuyện để kể.",
    stats: [
      { value: "09–14/12", label: "Năm ngày cùng nhau, khởi hành từ Hà Nội" },
      { value: "64", label: "Thành viên đăng ký đoàn" },
      { value: "18/18", label: "Người trả lời khảo sát sẵn lòng giới thiệu chương trình" },
      { value: "21", label: "Buổi Zoom đồng hành sau chuyến đi" },
    ],
    chapters: [
      {
        label: "Chặng 1",
        title: "Bản Cát Cát và thác Tình Yêu",
        text: "Cả đoàn khoác trang phục dân tộc, dạo bước bản Cát Cát và lưu lại những khoảnh khắc rực rỡ bên nhau.",
        images: [{ src: `${T12}cat-cat-nhom-trang-phuc-2x1.jpg`, alt: "Các thành viên trong trang phục H'Mông cười rạng rỡ giữa vườn cây ở bản Cát Cát" },
          { src: `${T12}cat-cat-nhom-truoc-ban-2x1.jpg`, alt: "Sáu thành viên trong trang phục dân tộc đứng dưới tán hoa vàng ở bản Cát Cát" },
        ],
      },
      {
        label: "Chặng 2",
        title: "Đường lên đỉnh",
        text: "Xuất phát trong đêm với đèn pin soi đường, đoàn leo bộ qua những cánh rừng và sườn núi phủ mây, nắm tay nhau tiếp sức qua từng chặng.",
        images: [{ src: `${T12}xuat-phat-dem-2x1.jpg`, alt: "Cả đoàn áo vàng tập trung chụp ảnh chung ở điểm xuất phát khi trời còn tối" },
          { src: `${T12}duong-len-nam-tay-2x1.jpg`, alt: "Sáu thành viên áo vàng nắm tay nhau giơ cao trên sườn núi Hoàng Liên Sơn" },
          { src: `${T12}duong-len-co-do-2x1.jpg`, alt: "Cả nhóm ngồi nghỉ trên sườn núi, vẫy cờ đỏ sao vàng giữa mây trời" },
        ],
      },
      {
        label: "Chặng 3",
        title: "Chạm đỉnh 3.143m",
        text: "Cả đoàn cùng nhau lên tới nóc nhà Đông Dương, dự lễ thượng cờ và ngắm bình minh trên biển mây.",
        images: [{ src: `${T12}dinh-le-thuong-co-2x1.jpg`, alt: "Cả đoàn đứng nghiêm dự lễ thượng cờ trên sàn đỉnh Fansipan, phía sau là biển mây" },
          { src: `${T12}dinh-binh-minh-bien-may-2x1.jpg`, alt: "Bình minh trên biển mây nhìn từ đỉnh Fansipan" },
          { src: `${T12}dinh-bia-3143-2x1.jpg`, alt: "Cả nhóm vẫy tay trên bệ chữ FANSIPAN 3.143m dưới trời xanh" },
        ],
      },
      {
        label: "Chặng 4",
        title: "Chia sẻ và nhận chứng nhận",
        text: "Tại Lan Rừng Retreat, mọi người ngồi lại kể câu chuyện của mình sau hành trình và nhận giấy chứng nhận chinh phục Fansipan.",
        images: [{ src: `${T12}chung-nhan-trao-tay-2x1.jpg`, alt: "Thành viên đeo vòng hoa hướng dương nhận giấy chứng nhận chinh phục Fansipan tận tay" },
          { src: `${T12}lan-rung-ca-doan-2x1.jpg`, alt: "Cả đoàn đeo vòng hoa hướng dương chụp ảnh chung trước màn hình chúc mừng ở Lan Rừng Retreat" },
        ],
      },
      {
        label: "Chặng 5",
        title: "Gala Fansipan và lửa trại",
        text: "Đêm Gala Fansipan và vòng lửa trại: mọi người nắm tay nhau, lắng nghe cảm xúc của chính mình và của đồng đội.",
        images: [{ src: `${T12}gala-san-nhay-2x1.jpg`, alt: "Mọi người giơ tay nhảy múa rộn ràng trước màn hình Gala Fansipan" },
          { src: `${T12}lua-trai-2x1.jpg`, alt: "Cả đoàn nắm tay nhau quanh đống lửa trại trong đêm ở Sa Pa" },
        ],
      },
      {
        label: "Sau hành trình",
        title: "21 buổi Zoom đồng hành",
        images: [],
        text: "Hành trình không dừng ở đỉnh núi: từ 19/12/2026, đoàn tiếp tục gặp nhau qua 21 buổi Zoom buổi tối (20:00–21:30, thứ Ba đến Chủ nhật).",
      },
    ],
  },
};
