import { PROGRAM_DIARIES, type DiaryImage } from "@/lib/programDiaries";
import { PROGRAM_DIARY_CARDS, type ProgramDiarySlug } from "@/lib/programDiarySlugs";
import { programImageCaption } from "@/lib/programImageCaptions";

/**
 * Các album của trang "Thư viện ảnh" (/gallery). Ảnh trong nhật ký hành trình được lấy tự động; ở đây chỉ khai thêm
 * ảnh thư viện chương trình (mô tả tra theo tên file trong programImageCaptions) và ảnh chỉ dùng cho trang này.
 * Không đưa ảnh chụp màn hình Zoom vào vì có tên người tham gia.
 */
export type AlbumPhoto = DiaryImage & { ratio: number };
export type PhotoAlbum = { id: string; title: string; note: string; href: string; linkLabel: string; photos: AlbumPhoto[] };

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
    "Bản Cát Cát, biển mây trên đỉnh và đêm Gala ở Sa Pa.",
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
    note: "Từ bài khởi động trước bình minh tới chân cột cờ trên đỉnh.",
    href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-video",
    linkLabel: "Xem video chuyến đi",
    photos: [
      extra("fansipan-t12-leo-khoi-dong-san-3x2.jpg", "Cả đoàn giơ cao hai tay khởi động trên sân lúc trời còn tối"),
      extra("fansipan-t12-leo-ca-doan-xuat-phat-3x2.jpg", "Cả đoàn chụp ảnh chung với băng rôn Chinh Phục Fansipan trước cánh rừng, sẵn sàng lên đường"),
      extra("fansipan-t12-leo-doi-mu-do-3x2.jpg", "Đội mũ đỏ nắm tay quyết tâm trên bãi cỏ dưới trời xanh"),
      extra("fansipan-t12-leo-nhom-giua-rung-3x2.jpg", "Một đội đông thành viên vẫy tay giữa rừng cây đầy nắng"),
      extra("fansipan-t12-leo-vay-tay-trong-rung-3x2.jpg", "Các thành viên giơ tay chào khi đi qua cánh rừng"),
      extra("fansipan-t12-leo-do-nhau-xuong-da-3x2.jpg", "Một thành viên đưa tay đỡ bạn cùng đoàn bước xuống vách đá"),
      extra("fansipan-t12-leo-thang-sat-3x2.jpg", "Các thành viên tươi cười leo qua đoạn thang sắt giữa rừng trúc"),
      extra("fansipan-t12-leo-tam-nguoi-truoc-nui-3x2.jpg", "Tám thành viên khoanh tay đứng thành hàng trước dãy núi"),
      extra("fansipan-t12-leo-nhom-tren-da-3x2.jpg", "Một đội ngồi nghỉ bên sườn núi, hai người phía sau vẫy cờ"),
      extra("fansipan-t12-leo-nam-nguoi-suon-nui-3x2.jpg", "Năm thành viên chống gậy, tạo dáng vui vẻ trên sườn núi"),
      extra("fansipan-t12-leo-doi-dai-bang-lua-3x2.jpg", "Đội 1 Đại Bàng Lửa cầm băng rôn bên chóp Fansipan"),
      extra("fansipan-t12-leo-chan-cot-co-3x2.jpg", "Các thành viên đứng dưới chân cột cờ, trước hàng chữ Fansipan 3.143m"),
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
