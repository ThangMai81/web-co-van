// Ảnh đại diện dự phòng cho người dạy khi dữ liệu khóa học chưa có avatar.
// Chỉ dùng ảnh thật đã có trên site (cắt khung vuông từ ảnh chân dung /images/Yến.jpg, không chỉnh sửa).
// coachSlug: trang hồ sơ /coaching/<slug> của người đó, để tên người dạy ở trang khóa học dẫn tới hồ sơ.
const KNOWN_AVATARS: { names: string[]; src: string; coachSlug?: string }[] = [
  {
    names: ["yến lê", "lê thị kim yến", "coach yến lê", "lê kim yến"],
    src: "/images/coaches/le-thi-kim-yen-avatar.jpg",
    coachSlug: "le-thi-kim-yen",
  },
];

function findKnown(name: string | null | undefined) {
  const key = (name ?? "").trim().toLocaleLowerCase("vi").replace(/\s+/g, " ");
  return KNOWN_AVATARS.find((entry) => entry.names.includes(key));
}

export function instructorAvatar(name: string | null | undefined, avatar?: string | null): string | null {
  if (avatar?.trim()) return avatar.trim();
  return findKnown(name)?.src ?? null;
}

/** Đường dẫn hồ sơ coach của người dạy (nếu đã biết), vd. "Yến Lê" -> "/coaching/le-thi-kim-yen". */
export function instructorProfileHref(name: string | null | undefined): string | null {
  const slug = findKnown(name)?.coachSlug;
  return slug ? `/coaching/${slug}` : null;
}
