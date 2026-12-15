// Ảnh đại diện dự phòng cho người dạy khi dữ liệu khóa học chưa có avatar.
// Chỉ dùng ảnh thật đã có trên site (cắt khung vuông từ ảnh chân dung /images/Yến.jpg, không chỉnh sửa).
const KNOWN_AVATARS: { names: string[]; src: string }[] = [
  { names: ["yến lê", "lê thị kim yến", "coach yến lê", "lê kim yến"], src: "/images/coaches/le-thi-kim-yen-avatar.jpg" },
];

export function instructorAvatar(name: string | null | undefined, avatar?: string | null): string | null {
  if (avatar?.trim()) return avatar.trim();
  const key = (name ?? "").trim().toLocaleLowerCase("vi").replace(/\s+/g, " ");
  return KNOWN_AVATARS.find((entry) => entry.names.includes(key))?.src ?? null;
}
