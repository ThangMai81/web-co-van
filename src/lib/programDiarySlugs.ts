/** Slug các chương trình có "Nhật ký hành trình". Tách riêng để thẻ chương trình không phải tải cả nội dung nhật ký. */
export const PROGRAM_DIARY_SLUGS = [
  "chinh-phuc-fansipan-thang-12-2026",
  "chinh-phuc-fansipan-noc-nha-dong-duong",
  "kinabalu-gap-go-chinh-minh",
] as const;

export type ProgramDiarySlug = (typeof PROGRAM_DIARY_SLUGS)[number];

export function hasProgramDiary(slug: string): slug is ProgramDiarySlug {
  return (PROGRAM_DIARY_SLUGS as readonly string[]).includes(slug);
}
