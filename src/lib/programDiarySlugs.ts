/** Slug các chương trình có "Nhật ký hành trình". Tách riêng để thẻ chương trình không phải tải cả nội dung nhật ký. */
export const PROGRAM_DIARY_SLUGS = [
  "chinh-phuc-fansipan-thang-12-2026",
  "chinh-phuc-fansipan-noc-nha-dong-duong",
  "kinabalu-gap-go-chinh-minh",
] as const;

export type ProgramDiarySlug = (typeof PROGRAM_DIARY_SLUGS)[number];

/** Tên ngắn và ảnh nhỏ của mỗi nhật ký, dùng cho dải "Xem tiếp nhật ký khác"; albumId = mốc album ở trang /gallery. */
export const PROGRAM_DIARY_CARDS: Record<ProgramDiarySlug, { label: string; image: string; albumId: string }> = {
  "chinh-phuc-fansipan-thang-12-2026": {
    label: "Fansipan, tháng 12/2026",
    albumId: "fansipan-thang-12",
    image: "/images/programs/community/fansipan-t12-ban-cong-may-2x1.jpg",
  },
  "chinh-phuc-fansipan-noc-nha-dong-duong": {
    label: "Fansipan, tháng 8/2026",
    albumId: "fansipan-thang-8",
    image: "/images/programs/community/fansipan-t8-suon-nui-hang-dai-2x1.jpg",
  },
  "kinabalu-gap-go-chinh-minh": {
    label: "Kinabalu, tháng 7/2026",
    albumId: "kinabalu-thang-7",
    image: "/images/programs/community/kinabalu-t7-ho-nuoc-co-to-quoc-2x1.jpg",
  },
};

export function hasProgramDiary(slug: string): slug is ProgramDiarySlug {
  return (PROGRAM_DIARY_SLUGS as readonly string[]).includes(slug);
}
