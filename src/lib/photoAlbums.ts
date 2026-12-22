import { PROGRAM_DIARIES, type DiaryImage } from "@/lib/programDiaries";
import { PROGRAM_DIARY_CARDS, type ProgramDiarySlug } from "@/lib/programDiarySlugs";
import { programImageCaption } from "@/lib/programImageCaptions";

/**
 * Các album của trang "Thư viện ảnh" (/gallery). Ảnh trong nhật ký hành trình được lấy tự động; ở đây chỉ khai thêm
 * ảnh thư viện chương trình (mô tả tra theo tên file trong programImageCaptions) và ảnh chỉ dùng cho trang này.
 * Không đưa ảnh chụp màn hình Zoom vào vì có tên người tham gia.
 */
export type AlbumPhoto = DiaryImage & { ratio: number };
/** navLabel: tên ngắn cho nút chọn album ở đầu trang (mặc định dùng title). */
export type PhotoAlbum = { id: string; title: string; navLabel?: string; note: string; href: string; linkLabel: string; photos: AlbumPhoto[] };

const COMMUNITY = "/images/programs/community/";

// Tỉ lệ ảnh ghi sẵn ở cuối tên file: "-2x1", "-3x2" hoặc "-4x3".
const withRatio = (image: DiaryImage): AlbumPhoto => {
  const [, width, height] = /-(\d)x(\d)\.\w+$/.exec(image.src) ?? [];
  return { ...image, ratio: width ? Number(width) / Number(height) : 4 / 3 };
};

const captioned = (files: string[]): DiaryImage[] =>
  files.map((file) => ({ src: COMMUNITY + file, alt: programImageCaption(file) ?? "Ảnh hoạt động của Sunshine Center" }));

const extra = (file: string, alt: string): DiaryImage => ({ src: COMMUNITY + file, alt });

function diaryAlbum(slug: ProgramDiarySlug, note: string, lead: DiaryImage[], more: DiaryImage[]): PhotoAlbum {
  const diaryImages = PROGRAM_DIARIES[slug].chapters.flatMap((chapter) => chapter.images);
  return {
    id: PROGRAM_DIARY_CARDS[slug].albumId,
    title: PROGRAM_DIARY_CARDS[slug].label,
    note,
    href: `/programs/${slug}#program-diary`,
    linkLabel: "Đọc nhật ký chuyến đi",
    photos: [...lead, ...diaryImages, ...more].map(withRatio),
  };
}

export const PHOTO_ALBUMS: PhotoAlbum[] = [
  diaryAlbum(
    "chinh-phuc-fansipan-thang-12-2026",
    "Biển mây trên đỉnh, đêm Gala và ngày dạo bản Cát Cát ở Sa Pa.",
    [extra("fansipan-t12-ban-cong-nhom-ban-2x1.jpg", "Bảy thành viên giơ tay cười rạng rỡ trên ban công, phía sau là núi và mây")],
    [
      extra("fansipan-t12-thac-nhom-bay-nguoi-4x3.jpg", "Bảy thành viên mặc trang phục vùng cao giơ tay tươi cười bên chân thác ở bản Cát Cát"),
      extra("fansipan-t12-suoi-da-nhom-4x3.jpg", "Sáu thành viên mặc trang phục vùng cao cười tươi, đứng thành hàng trên những tảng đá giữa suối"),
      extra("fansipan-t12-bua-com-chung-2x1.jpg", "Các thành viên quây quần trò chuyện quanh bàn ăn"),
      extra("fansipan-t12-ca-doan-nhan-qua-2x1.jpg", "Cả đoàn đeo vòng hoa hướng dương, cầm giấy chứng nhận và túi quà ở Lan Rừng Retreat"),
      ...captioned([
        "fansipan-t12-thac-tinh-yeu-cover-4x3.jpg",
        "fansipan-t12-cat-cat-bac-thang-gallery-4x3.jpg",
        "fansipan-t12-gala-san-khau-gallery-4x3.jpg",
        "fansipan-t12-gala-banh-kem-gallery-4x3.jpg",
      ]),
    ],
  ),
  {
    id: "fansipan-thang-12-duong-leo",
    title: "Trên đường leo Fansipan, tháng 12/2026",
    navLabel: "Đường leo tháng 12",
    note: "Bài khởi động trước bình minh, bốn đội lúc xuất phát, đường rừng, sàn đỉnh lộng gió và lối về.",
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-video",
    linkLabel: "Xem video chuyến đi",
    photos: [
      extra("fansipan-t12-leo-khoi-dong-san-3x2.jpg", "Cả đoàn giơ cao hai tay khởi động trên sân lúc trời còn tối"),
      extra("fansipan-t12-leo-doi-1-dai-bang-lua-xuat-phat-3x2.jpg", "Đội 1 Đại Bàng Lửa vẫy tay cùng băng rôn trước giờ xuất phát"),
      extra("fansipan-t12-leo-doi-2-gia-dinh-3x2.jpg", "Đội 2 Gia Đình nắm tay quyết tâm bên băng rôn trước giờ xuất phát"),
      extra("fansipan-t12-leo-doi-3-khat-vong-3x2.jpg", "Đội 3 Khát Vọng giơ tay chào bên băng rôn trước giờ xuất phát"),
      extra("fansipan-t12-leo-doi-4-toa-sang-3x2.jpg", "Đội 4 Tỏa Sáng tươi cười bên băng rôn trước giờ xuất phát"),
      extra("fansipan-t12-leo-doi-mu-do-3x2.jpg", "Đội mũ đỏ nắm tay quyết tâm trên bãi cỏ dưới trời xanh"),
      extra("fansipan-t12-leo-nhom-giua-rung-3x2.jpg", "Một đội đông thành viên vẫy tay giữa rừng cây đầy nắng"),
      extra("fansipan-t12-leo-tam-nguoi-truoc-nui-3x2.jpg", "Tám thành viên khoanh tay đứng thành hàng trước dãy núi"),
      extra("fansipan-t12-leo-nhay-reo-3x2.jpg", "Cả nhóm giơ tay nhảy lên reo vui trên bãi cỏ, phía sau là núi trong nắng"),
      extra("fansipan-t12-leo-nam-nguoi-suon-nui-3x2.jpg", "Năm thành viên chống gậy, tạo dáng vui vẻ trên sườn núi"),
      extra("fansipan-t12-leo-nhom-tren-da-3x2.jpg", "Một đội ngồi nghỉ bên sườn núi, hai người phía sau vẫy cờ"),
      extra("fansipan-t12-leo-thang-sat-3x2.jpg", "Các thành viên tươi cười leo qua đoạn thang sắt giữa rừng trúc"),
      extra("fansipan-t12-leo-doi-dai-bang-lua-3x2.jpg", "Đội 1 Đại Bàng Lửa cầm băng rôn bên chóp Fansipan"),
      extra("fansipan-t12-leo-chan-cot-co-3x2.jpg", "Các thành viên đứng dưới chân cột cờ, trước hàng chữ Fansipan 3.143m"),
      extra("fansipan-t12-leo-vay-tay-trong-rung-3x2.jpg", "Các thành viên giơ tay chào khi đi qua cánh rừng"),
    ].map(withRatio),
  },
  {
    id: "fansipan-thang-12-dinh",
    title: "Đỉnh Fansipan và biển mây, tháng 12/2026",
    navLabel: "Đỉnh và biển mây",
    note: "Rạng đông, lễ thượng cờ, sân chùa trong sương và những tầng mây dưới chân.",
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary",
    linkLabel: "Đọc nhật ký chuyến đi",
    photos: [
      extra("fansipan-t12-dinh-tuong-phat-giua-may-3x2.jpg", "Tượng Phật và khu chùa Fansipan nổi lên giữa biển mây, nhìn từ dưới mái ngói"),
      extra("fansipan-t12-dinh-keo-co-3x2.jpg", "Lá cờ đỏ sao vàng được kéo lên cột cờ Fansipan 3.143m dưới trời xanh"),
      extra("fansipan-t12-dinh-chao-co-3x2.jpg", "Cả đoàn đặt tay lên ngực trong lễ chào cờ trên sàn đỉnh, phía sau là mây trắng"),
      extra("fansipan-t12-dinh-bien-may-troi-xanh-3x2.jpg", "Biển mây trắng dưới trời xanh, nhìn từ sườn núi gần đỉnh Fansipan"),
      extra("fansipan-t12-dinh-doi-thuong-co-3x2.jpg", "Đội nghi lễ áo trắng bước lên bậc đá tới chân cột cờ trên đỉnh Fansipan"),
      extra("fansipan-t12-dinh-san-chua-trong-suong-3x2.jpg", "Các thành viên xếp hàng quay lưng trước sân chùa chìm trong sương"),
      extra("fansipan-t12-dinh-chuong-trong-suong-3x2.jpg", "Các thành viên đứng lặng bên quả chuông lớn trong màn sương trắng"),
      extra("fansipan-t12-dinh-cau-da-trong-suong-3x2.jpg", "Một đội mặc áo mưa, đội mũ đỏ tươi cười trên lối đi lát đá đầy sương"),
      extra("fansipan-t12-dinh-nui-xanh-may-trang-3x2.jpg", "Những dãy núi xanh thẫm nối nhau dưới tầng mây trắng"),
      extra("fansipan-t12-dinh-rang-dong-3x2.jpg", "Rạng đông hé vệt sáng cam phía trên biển mây"),
    ].map(withRatio),
  },
  {
    id: "fansipan-thang-12-ve-dich",
    title: "Đường về và đích đến, tháng 12/2026",
    navLabel: "Đường về và đích đến",
    note: "Những chặng nghỉ trên sườn núi, rồi vòng hoa và cái ôm chờ sẵn ở chân núi khi trời đã tối.",
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary",
    linkLabel: "Đọc nhật ký chuyến đi",
    photos: [
      extra("fansipan-t12-ve-nhom-vay-co-3x2.jpg", "Một nhóm ngồi nghỉ trên sườn núi mây phủ, vẫy tay và giơ cờ"),
      extra("fansipan-t12-ve-suon-nui-may-troi-3x2.jpg", "Mây trôi qua sườn núi xanh, một nhóm nhỏ đứng dưới chân cột điện trên đỉnh đồi"),
      extra("fansipan-t12-ve-bon-nguoi-bai-co-3x2.jpg", "Bốn thành viên giơ tay trên bãi cỏ, phía sau là dãy núi trong nắng"),
      extra("fansipan-t12-ve-ba-nguoi-ao-vang-3x2.jpg", "Ba thành viên áo vàng dừng chân bên cọc gỗ giữa lùm trúc"),
      extra("fansipan-t12-ve-reo-vui-xuong-nui-3x2.jpg", "Thành viên đội đèn pin giơ tay reo vui khi vừa xuống tới chân núi"),
      extra("fansipan-t12-ve-gio-non-an-mung-3x2.jpg", "Thành viên áo đỏ giơ cao chiếc nón ăn mừng khi về đích trong đêm"),
      extra("fansipan-t12-ve-don-ban-chan-nui-3x2.jpg", "Hai người ra đón, cầm sẵn vòng hoa cho thành viên vừa xuống núi lúc chập tối"),
      extra("fansipan-t12-ve-deo-vong-hoa-3x2.jpg", "Các thành viên được đeo vòng hoa hướng dương ở điểm về đích"),
      extra("fansipan-t12-ve-bo-vong-hoa-3x2.jpg", "Bó vòng hoa hướng dương được mang tới tặng các thành viên trong đêm"),
      extra("fansipan-t12-ve-om-nhau-3x2.jpg", "Những cái ôm mừng nhau ở chân núi khi trời đã tối"),
      extra("fansipan-t12-ve-bon-nguoi-ve-dich-3x2.jpg", "Bốn thành viên đeo huy chương, tươi cười chụp ảnh ở điểm về đích"),
      extra("fansipan-t12-ve-mot-doi-ve-dich-3x2.jpg", "Một đội xếp hàng chụp ảnh chung ở điểm về đích trong đêm"),
    ].map(withRatio),
  },
  {
    id: "fansipan-thang-12-gala",
    title: "Đêm Gala và lửa trại Fansipan, tháng 12/2026",
    navLabel: "Gala và lửa trại",
    note: "Sân khấu Gala, vòng tay quanh lửa trại và những giờ quây quần ở hội trường.",
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary",
    linkLabel: "Đọc nhật ký chuyến đi",
    photos: [
      extra("fansipan-t12-gala-lua-trai-nam-tay-2x1.jpg", "Hàng người nắm tay nhau cười vui bên ngọn lửa trại"),
      extra("fansipan-t12-gala-ca-doan-nhay-mua-2x1.jpg", "Các thành viên giơ tay nhảy múa trước sân khấu Gala Fansipan"),
      extra("fansipan-t12-gala-hat-cung-nhau-2x1.jpg", "Mọi người giơ cao tay, cười vui và hát cùng nhau trên sân khấu đêm Gala"),
      extra("fansipan-t12-gala-dan-hang-san-khau-2x1.jpg", "Các thành viên dàn hàng tạo dáng vui nhộn trên sân khấu Gala Fansipan"),
      extra("fansipan-t12-lua-trai-2x1.jpg", "Cả đoàn nắm tay nhau quanh đống lửa trại trong đêm ở Sa Pa"),
      extra("fansipan-t12-gala-lua-trai-tu-tren-2x1.jpg", "Vòng tròn quanh lửa trại nhìn từ trên cao"),
      extra("fansipan-t12-gala-lua-trai-san-nha-hang-2x1.jpg", "Cả đoàn đứng thành vòng quanh lửa trại, phía sau là màn hình Gala Fansipan"),
      extra("fansipan-t12-gala-ngoi-vong-hoi-truong-2x1.jpg", "Các thành viên đeo vòng hoa hướng dương ngồi quây quần trong hội trường"),
      extra("fansipan-t12-gala-reo-vui-hoi-truong-2x1.jpg", "Các thành viên giơ tay reo vui trong hội trường"),
      extra("fansipan-t12-gala-om-nhau-hoi-truong-2x1.jpg", "Cả nhóm ôm nhau thành vòng tròn trước màn hình chúc mừng chinh phục Fansipan"),
      extra("fansipan-t12-gala-vuon-hoa-chin-nguoi-2x1.jpg", "Chín thành viên tươi cười bên giàn hoa tím"),
      extra("fansipan-t12-gala-ban-cong-bay-nguoi-2x1.jpg", "Bảy thành viên khoanh tay đứng giữa hai chiếc đèn lồng gỗ trên ban công nhìn ra núi"),
    ].map(withRatio),
  },
  diaryAlbum(
    "chinh-phuc-fansipan-noc-nha-dong-duong",
    "Đường rừng, mùa hoa, những gốc cây cổ thụ và ruộng bậc thang mùa lúa.",
    captioned(["fansipan-doan-dong-co-cover-4x3.jpg"]),
    [
      extra("fansipan-t8-duong-rung-dang-tay-2x1.jpg", "Các thành viên dang tay chào trên đường rừng, phía sau là cả đoàn đang đi tới"),
      extra("fansipan-t8-nghi-than-cay-2x1.jpg", "Năm thành viên ngồi nghỉ trên thân cây lớn giữa rừng"),
      extra("fansipan-t8-doi-hoa-ba-ban-2x1.jpg", "Ba thành viên tươi cười trên sườn đồi đầy hoa rừng tím hồng"),
      extra("fansipan-t8-rung-vay-tay-2x1.jpg", "Hai thành viên giơ tay vui cười giữa rừng cây"),
      extra("fansipan-t8-bang-qua-suoi-da-2x1.jpg", "Bốn người đeo ba lô bước qua suối đá giữa rừng"),
      extra("fansipan-t8-ruong-bac-thang-ba-nguoi-4x3.jpg", "Ba thành viên mặc trang phục vùng cao mỉm cười bên ruộng lúa bậc thang"),
      extra("fansipan-t8-ruong-bac-thang-nhin-xa-4x3.jpg", "Ba thành viên nắm tay nhau, quay lưng ngắm ruộng bậc thang và dãy núi"),
      ...captioned(["fansipan-doan-chum-tay-gallery-4x3.jpg", "fansipan-doan-nghi-rung-gallery-4x3.jpg", "fansipan-coach-yen-gallery-4x3.jpg", "fansipan-hoc-vien-tren-song-nui-gallery-4x3.jpg"]),
    ],
  ),
  diaryAlbum(
    "kinabalu-gap-go-chinh-minh",
    "Vách đá granite, đỉnh Low’s Peak và chiều ở Kota Kinabalu.",
    captioned(["kinabalu-doan-dinh-cover-4x3.jpg"]),
    captioned(["kinabalu-vuot-vach-da-gallery-4x3.jpg", "kinabalu-nghi-tren-da-gallery-4x3.jpg", "kinabalu-t7-thanh-duong-trai-tim-gallery-4x3.jpg", "kinabalu-doan-san-bay-gallery-4x3.jpg"]),
  ),
  {
    id: "off-chua-lanh",
    title: "Off chữa lành",
    note: "Suối mát, biển xanh và những vòng tròn chia sẻ.",
    href: "/programs/off-chua-lanh-thang-6",
    linkLabel: "Xem chương trình",
    photos: captioned([
      "off-chua-lanh-doan-suoi-cover-4x3.jpg",
      "off-chua-lanh-tam-suoi-cover-4x3.jpg",
      "off-chua-lanh-cheo-sup-gallery-4x3.jpg",
      "off-chua-lanh-doan-bai-bien-gallery-4x3.jpg",
      "off-chua-lanh-vong-tron-chia-se-gallery-4x3.jpg",
    ]).map(withRatio),
  },
  {
    id: "trai-he",
    title: "Trại hè",
    note: "Các bạn nhỏ cùng chơi, cùng đi rừng và cùng lớn lên.",
    href: "/programs/trai-he-khai-tam-2027",
    linkLabel: "Xem chương trình",
    photos: captioned([
      "trai-he-thieu-nhi-cover-4x3.jpg",
      "trai-he-tro-choi-doan-doi-gallery-4x3.jpg",
      "trai-he-co-yen-cung-cac-ban-gallery-4x3.jpg",
      "trai-he-nhom-vuot-rung-gallery-4x3.jpg",
      "trai-he-co-yen-bien-may-gallery-4x3.jpg",
    ]).map(withRatio),
  },
];
