import Link from "next/link";
import { contactHref } from "@/lib/contactHref";

// Số cột còn trống ở hàng cuối (lưới 2 cột từ sm, 3 cột từ lg, khớp StoriesList). Hàng đủ thẻ thì ô này chiếm cả hàng.
const SM_SPAN = ["sm:col-span-2", "sm:col-span-1"] as const;
const LG_SPAN = ["lg:col-span-3", "lg:col-span-2", "lg:col-span-1"] as const;

/** Ô cuối danh sách lời kể: mời học viên cũ gửi câu chuyện của mình (mở form với mục "Điều khác" để có ô viết). */
export function shareStorySpan(storyCount: number) {
  return `${SM_SPAN[storyCount % 2]} ${LG_SPAN[storyCount % 3]}`;
}

export function ShareStoryCard() {
  return (
    <Link
      href={contactHref({ concern: "khac", askAbout: "cách gửi câu chuyện của mình" })}
      className="group flex h-full flex-col justify-center gap-3 rounded-2xl border-2 border-dashed border-yellow/45 p-6 text-white transition-colors hover:border-yellow hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow sm:p-7"
    >
      <h3 className="font-display text-2xl font-bold leading-snug">Bạn từng đi cùng Sunshine?</h3>
      <p className="max-w-[52ch] text-sm leading-relaxed text-white/80">
        Gửi cho chúng tôi vài dòng về trải nghiệm của bạn, để người đi sau có thêm động lực.
      </p>
      <span className="mt-1 text-sm font-bold text-yellow underline decoration-2 underline-offset-4">
        Kể câu chuyện của bạn{" "}
        <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
          →
        </span>
      </span>
    </Link>
  );
}
