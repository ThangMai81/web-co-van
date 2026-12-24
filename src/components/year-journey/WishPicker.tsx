"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import type { StoredUser } from "@/lib/auth";
import { contactHref } from "@/lib/contactHref";
import { signInHref } from "@/lib/signInHref";
import { JOURNEY_PATH, readLocalWishes, saveWishes, WISHES, WISH_YEAR } from "@/lib/yearJourney";
import styles from "./YearJourney.module.css";

type Saved = "idle" | "busy" | "account" | "device" | "error";

/** Chỉ render ở trình duyệt (đọc localStorage lúc khởi tạo). `initial`: lựa chọn trong tài khoản; null (khách, hoặc
 * không tải được tài khoản) thì lưu trên thiết bị, để không ghi đè lựa chọn cũ trong tài khoản. */
export function WishPicker({ user, initial }: { user: StoredUser | null; initial: string[] | null }) {
  const [choices, setChoices] = useState<string[]>(() => initial ?? readLocalWishes(user));
  const [saved, setSaved] = useState<Saved>("idle");

  function toggle(id: string) {
    setChoices((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]));
    setSaved("idle");
  }

  async function save() {
    if (saved === "busy") return;
    setSaved("busy");
    try {
      setSaved(await saveWishes(user, choices, initial !== null));
    } catch {
      setSaved("error");
    }
  }

  const picked = WISHES.filter((wish) => choices.includes(wish.id));
  const done = saved === "account" || saved === "device";

  return (
    <div>
      <ul className={styles.wishes}>
        {WISHES.map((wish) => {
          const on = choices.includes(wish.id);
          return (
            <li key={wish.id}>
              <button type="button" aria-pressed={on} onClick={() => toggle(wish.id)} className={styles.wish}>
                <span className={styles.stamp} aria-hidden="true">
                  <Check size={22} strokeWidth={3} />
                </span>
                <span className="block pr-12 text-lg font-bold leading-snug text-blue">{wish.title}</span>
                <span className="mt-1 block text-ink/75">{wish.note}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="button" onClick={save} aria-disabled={saved === "busy"} className={styles.saveWish}>
          {saved === "busy" ? "Đang lưu…" : `Lưu lời hẹn ${WISH_YEAR}`}
        </button>
        <p role="status" className="min-h-6 font-medium text-blue">
          {saved === "account" && (picked.length ? "Đã lưu vào tài khoản của bạn." : "Đã bỏ hết lựa chọn.")}
          {saved === "device" && (picked.length ? "Đã lưu trên thiết bị này." : "Đã bỏ hết lựa chọn.")}
          {saved === "error" && "Chưa lưu được. Bạn thử lại sau ít phút nhé."}
        </p>
      </div>

      {done && picked.length > 0 && (
        <p className={styles.afterSave}>
          Trang chưa tự gửi nhắc. Muốn được báo khi mở đăng ký, bạn{" "}
          <Link href={contactHref({ concern: "chuyen_di_trai_nghiem", askAbout: picked[0].askAbout })} className={styles.inkLink}>
            để lại thông tin
          </Link>{" "}
          để Sunshine liên hệ.
        </p>
      )}
      {!user && (
        <p className="mt-4 text-ink/75">
          Đã có tài khoản?{" "}
          <Link href={signInHref(`${JOURNEY_PATH}#loi-hen`)} className={styles.inkLink}>
            Đăng nhập
          </Link>{" "}
          để xem hành trình của riêng bạn.
        </p>
      )}
    </div>
  );
}
