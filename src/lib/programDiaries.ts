/**
 * "Nhật ký hành trình" cho chương trình đã diễn ra (theo slug).
 * Nguồn: ảnh/video trên Drive Sunshine Center (thư mục chuyến đi, ảnh nhiếp ảnh chặng leo "Fansipan/Máy 1" và "Fansipan/Không Logo", video Highlight 12.12, ảnh hội trường "Ảnh tại hội trường", clip bình minh trên đỉnh),
 * biểu mẫu thông tin đoàn (chỉ đếm số người), phiếu khảo sát sau chuyến đi (chỉ số liệu tổng hợp, không trích lời ai)
 * và bảng lịch 21 buổi Zoom sau chuyến đi. Không thêm chi tiết nào ngoài các nguồn đó.
 * Chuyến tháng 8/2026: thư mục Drive "NHAT KY HANH TRINH FANSIPAN - anh da chon" (tên file ghi sẵn 6 chặng) và "fansipan ảnh (tour)".
 * Chuyến Kinabalu tháng 7/2026: thư mục Drive "Kinabalu T7 2026 c Quỳnh Trang"; chỉ tả những gì thấy trong ảnh.
 */
import type { ProgramDiarySlug } from "@/lib/programDiarySlugs";

export type DiaryStat = { value: string; label: string };
export type DiaryImage = { src: string; alt: string };
/** album: mốc album ở trang /gallery có thêm ảnh của riêng chặng này (xem photoAlbums.ts). */
export type DiaryChapter = { label: string; title: string; text: string; images: DiaryImage[]; album?: { id: string; label: string } };
export type ProgramDiary = { intro: string; stats: DiaryStat[]; chapters: DiaryChapter[] };

const T12 = "/images/programs/community/fansipan-t12-";
const T8 = "/images/programs/community/fansipan-t8-";
const KINABALU = "/images/programs/community/kinabalu-t7-";

export const PROGRAM_DIARIES: Record<ProgramDiarySlug, ProgramDiary> = {
  "chinh-phuc-fansipan-thang-12-2026": {
    intro: "Từ 10 đến 13/12/2026: những ngày cùng nhau ở Sa Pa, lên đỉnh Fansipan và trở về với nhiều câu chuyện để kể.",
    stats: [
      { value: "10–13/12", label: "Bốn ngày cùng nhau ở Sa Pa" },
      { value: "64", label: "Thành viên đăng ký đoàn" },
      { value: "18/18", label: "Người trả lời khảo sát sẵn lòng giới thiệu chương trình" },
      { value: "21", label: "Buổi Zoom đồng hành sau chuyến đi" },
    ],
    chapters: [
      {
        label: "Chặng 1 · 10/12",
        title: "Đường lên đỉnh",
        album: { id: "fansipan-thang-12-duong-leo", label: "Xem thêm ảnh trên đường leo" },
        text: "Buổi sáng, bốn đội Đại Bàng Lửa, Gia Đình, Khát Vọng và Tỏa Sáng cầm băng rôn chụp ảnh, rồi cả đoàn cùng lên đường. Hành trình đi qua rừng cây, vách đá và sườn núi đầy nắng, chỗ nào khó thì có bạn đưa tay đỡ.",
        images: [{ src: `${T12}duong-len-ca-doan-xuat-phat-2x1.jpg`, alt: "Cả đoàn chụp ảnh chung với băng rôn Chinh Phục Fansipan ở điểm xuất phát" },
          { src: `${T12}duong-len-nam-tay-2x1.jpg`, alt: "Sáu thành viên áo vàng nắm tay nhau giơ cao trên sườn núi Hoàng Liên Sơn" },
          { src: `${T12}duong-len-do-nhau-2x1.jpg`, alt: "Một thành viên đưa tay đỡ bạn cùng đoàn bước qua vách đá" },
          { src: `${T12}duong-len-co-do-2x1.jpg`, alt: "Cả nhóm ngồi nghỉ trên sườn núi, vẫy cờ đỏ sao vàng giữa mây trời" },
        ],
      },
      {
        label: "Chặng 2 · 11/12",
        title: "Chạm đỉnh 3.143m",
        album: { id: "fansipan-thang-12-dinh", label: "Xem thêm ảnh trên đỉnh và biển mây" },
        text: "Cả đoàn cùng nhau lên tới nóc nhà Đông Dương, dự lễ thượng cờ và ngắm bình minh trên biển mây.",
        images: [{ src: `${T12}dinh-le-thuong-co-2x1.jpg`, alt: "Cả đoàn đứng nghiêm dự lễ thượng cờ trên sàn đỉnh Fansipan, phía sau là biển mây" },
          { src: `${T12}dinh-binh-minh-bien-may-2x1.jpg`, alt: "Bình minh trên biển mây nhìn từ đỉnh Fansipan" },
          { src: `${T12}dinh-bia-3143-2x1.jpg`, alt: "Cả nhóm vẫy tay trên bệ chữ FANSIPAN 3.143m dưới trời xanh" },
        ],
      },
      {
        label: "Chặng 3 · Tối 11/12",
        title: "Về đích",
        album: { id: "fansipan-thang-12-ve-dich", label: "Xem thêm ảnh đường về và đích đến" },
        text: "Trời tối dần khi từng nhóm xuống tới chân núi. Đón họ ở đó là những cái ôm và vòng hoa hướng dương.",
        images: [{ src: `${T12}ve-dich-ca-doan-2x1.jpg`, alt: "Cả đoàn đeo vòng hoa hướng dương chụp ảnh chung ở chân núi trong đêm" },
          { src: `${T12}ve-dich-om-nhau-2x1.jpg`, alt: "Các thành viên ôm nhau mừng rỡ khi gặp lại ở điểm về đích" },
          { src: `${T12}ve-dich-hoa-huong-duong-2x1.jpg`, alt: "Thành viên đội đèn pin cười tươi đón vòng hoa hướng dương" },
        ],
      },
      {
        label: "Chặng 4 · 12/12",
        title: "Chia sẻ và nhận chứng nhận",
        text: "Tại Lan Rừng Retreat, mọi người ngồi lại kể câu chuyện của mình sau hành trình và nhận giấy chứng nhận chinh phục Fansipan. Ngoài ban công, nắng lên và mây còn vương trên sườn núi.",
        images: [{ src: `${T12}chung-nhan-trao-tay-2x1.jpg`, alt: "Thành viên đeo vòng hoa hướng dương nhận giấy chứng nhận chinh phục Fansipan tận tay" },
          { src: `${T12}lan-rung-ca-doan-2x1.jpg`, alt: "Cả đoàn đeo vòng hoa hướng dương chụp ảnh chung trước màn hình chúc mừng ở Lan Rừng Retreat" },
          { src: `${T12}chung-nhan-gio-cao-2x1.jpg`, alt: "Các thành viên giơ cao giấy chứng nhận, reo vui trên sân khấu Lan Rừng Retreat" },
          { src: `${T12}ban-cong-may-2x1.jpg`, alt: "Chín thành viên vẫy tay trên ban công nhìn ra núi và mây dưới trời xanh" },
        ],
      },
      {
        label: "Chặng 5 · Tối 12/12",
        title: "Gala Fansipan và lửa trại",
        album: { id: "fansipan-thang-12-gala", label: "Xem thêm ảnh đêm Gala và lửa trại" },
        text: "Đêm Gala Fansipan và vòng lửa trại: mọi người nắm tay nhau, lắng nghe cảm xúc của chính mình và của đồng đội.",
        images: [{ src: `${T12}gala-san-nhay-2x1.jpg`, alt: "Mọi người giơ tay nhảy múa rộn ràng trước màn hình Gala Fansipan" },
          { src: `${T12}gala-lua-trai-vong-tay-2x1.jpg`, alt: "Cả đoàn nắm tay nhau múa quanh đống lửa trại, người xem vỗ tay cổ vũ" },
        ],
      },
      {
        label: "Chặng 6 · 13/12",
        title: "Bản Cát Cát và thác Tình Yêu",
        text: "Cả đoàn khoác trang phục dân tộc, dạo bước bản Cát Cát và lưu lại những khoảnh khắc rực rỡ bên nhau.",
        images: [{ src: `${T12}cat-cat-nhom-trang-phuc-2x1.jpg`, alt: "Các thành viên trong trang phục H'Mông cười rạng rỡ giữa vườn cây ở bản Cát Cát" },
          { src: `${T12}cat-cat-nhom-truoc-ban-2x1.jpg`, alt: "Sáu thành viên trong trang phục dân tộc đứng dưới tán hoa vàng ở bản Cát Cát" },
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
  "chinh-phuc-fansipan-noc-nha-dong-duong": {
    intro: "Tháng 8/2026: đi bộ xuyên rừng, qua suối, qua những sườn núi phủ mây để đứng bên chóp Fansipan 3.143m.",
    // Số liệu chuyến đi đã có ở khối thống kê của trang nên không lặp lại ở đây.
    stats: [],
    chapters: [
      {
        label: "Chặng 1",
        title: "Xuất phát",
        text: "Ba lô lên vai, cả đoàn nối nhau thành một hàng dài trên con đường đá nhỏ dẫn vào rừng.",
        images: [
          { src: `${T8}xuat-phat-hang-dai-2x1.jpg`, alt: "Cả đoàn đeo ba lô nối nhau thành hàng dài trên con đường đá vào rừng" },
        ],
      },
      {
        label: "Chặng 2",
        title: "Vượt suối, xuyên rừng",
        text: "Bước qua bờ đá bên dòng suối rồi đi sâu vào rừng, giữa những thân cây phủ rêu và nắng xuyên qua tán lá.",
        images: [
          { src: `${T8}vuot-suoi-2x1.jpg`, alt: "Các thành viên bước trên bờ đá qua dòng suối giữa rừng" },
          { src: `${T8}xuyen-rung-2x1.jpg`, alt: "Đoàn leo núi đi thành hàng trong khu rừng ngập nắng" },
        ],
      },
      {
        label: "Chặng 3",
        title: "Mùa hoa",
        text: "Dọc đường mòn, hoa rừng tím hồng nở rộ. Mọi người dừng chân, cười đùa và chụp cho nhau vài tấm ảnh.",
        images: [
          { src: `${T8}mua-hoa-dang-tay-2x1.jpg`, alt: "Các thành viên tươi cười dang tay bên khóm hoa rừng tím hồng" },
          { src: `${T8}mua-hoa-nhom-ban-2x1.jpg`, alt: "Năm bạn trẻ áo vàng khoanh tay đứng cạnh nhau giữa rừng" },
        ],
      },
      {
        label: "Chặng 4",
        title: "Rừng cổ thụ",
        text: "Nghỉ chân bên những gốc cây lớn và thân gỗ bắc ngang suối, cả nhóm lấy lại sức cho chặng dốc phía trước.",
        images: [
          { src: `${T8}rung-co-thu-cau-go-2x1.jpg`, alt: "Cả nhóm giơ tay vui mừng trên thân cây lớn bắc ngang dòng suối" },
          { src: `${T8}rung-co-thu-nhom-2x1.jpg`, alt: "Sáu thành viên tạo dáng dưới gốc cây cổ thụ" },
        ],
      },
      {
        label: "Chặng 5",
        title: "Trên sườn núi",
        text: "Ra khỏi rừng, đường dốc men theo sườn núi xanh. Mây tràn xuống thung lũng ngay dưới chân.",
        images: [
          { src: `${T8}suon-nui-hang-dai-2x1.jpg`, alt: "Đoàn leo núi nối nhau lên dốc giữa sườn núi xanh rậm" },
          { src: `${T8}suon-nui-giang-tay-2x1.jpg`, alt: "Một thành viên giơ cao hai tay giữa thung lũng phủ mây" },
        ],
      },
      {
        label: "Chặng 6",
        title: "Chạm đỉnh 3.143m",
        text: "Đỉnh Fansipan ngày hôm ấy phủ kín sương mù. Bên chóp “Top of Indochina”, lá cờ đỏ sao vàng tung bay trong gió.",
        images: [
          { src: `${T8}dinh-co-to-quoc-2x1.jpg`, alt: "Hai thành viên cầm cờ đỏ sao vàng bên chóp Fansipan trong sương mù" },
          { src: `${T8}dinh-nam-tay-2x1.jpg`, alt: "Hai thành viên nắm tay nhau trước chóp Fansipan" },
        ],
      },
    ],
  },
  "kinabalu-gap-go-chinh-minh": {
    intro: "Tháng 7/2026: những vách đá xám trên biển mây, tấm biển Low’s Peak và một buổi chiều thảnh thơi ở Kota Kinabalu.",
    // Số liệu chuyến đi đã có ở khối thống kê của trang nên không lặp lại ở đây.
    stats: [],
    chapters: [
      {
        label: "Vách đá",
        title: "Đứng trên biển mây",
        text: "Qua khỏi rừng cây là cả một sườn đá xám trải rộng. Mây nằm thấp phía dưới, còn trước mắt là trời xanh.",
        images: [
          { src: `${KINABALU}da-granite-chi-tay-2x1.jpg`, alt: "Một thành viên đeo ba lô xanh giơ ngón cái trên sườn đá Kinabalu, phía dưới là biển mây" },
        ],
      },
      {
        label: "Đỉnh núi",
        title: "Low’s Peak 4.095m",
        text: "Bên tấm biển của Vườn quốc gia Kinabalu, mọi người tựa vào nhau chụp tấm ảnh trên điểm cao nhất của ngọn núi.",
        images: [
          { src: `${KINABALU}bien-dinh-lows-peak-2x1.jpg`, alt: "Năm thành viên chụp ảnh chung bên tấm biển Low’s Peak trên đỉnh Kinabalu" },
        ],
      },
      {
        label: "Hồ nước",
        title: "Lá cờ soi bóng",
        text: "Giữa sườn đá có một vũng nước lặng như gương. Cả nhóm căng lá cờ đỏ sao vàng và thấy chính mình trong mặt nước.",
        images: [
          { src: `${KINABALU}ho-nuoc-co-to-quoc-2x1.jpg`, alt: "Cả nhóm căng cờ đỏ sao vàng trên sườn đá, soi bóng xuống mặt nước" },
        ],
      },
      {
        label: "Thành phố",
        title: "Chiều ở Kota Kinabalu",
        text: "Rời núi, thay áo gió bằng váy áo rực rỡ, cả đoàn dạo bên thánh đường mái vòm xanh của thành phố Kota Kinabalu.",
        images: [
          { src: `${KINABALU}thanh-duong-giang-tay-2x1.jpg`, alt: "Cả đoàn giang tay chụp ảnh trước thánh đường mái vòm xanh ở Kota Kinabalu" },
        ],
      },
    ],
  },
};
