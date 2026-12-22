import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { contactHref } from "@/lib/contactHref";

// Số cột còn trống ở hàng cuối (lưới 2 cột từ sm, 3 cột từ lg, khớp CourseGrid). Hàng đã đủ thẻ thì ẩn.
const SM_SPAN = ["sm:hidden", "sm:block"] as const;
const LG_SPAN = ["lg:hidden", "lg:col-span-2 lg:block", "lg:col-span-1 lg:block"] as const;

/** Lấp ô trống cuối lưới khóa học. Điện thoại không hiện: ngay dưới lưới đã có mục "Bạn đang tìm điều gì?". */
export default function CourseHelpCard({ itemCount }: { itemCount: number }) {
  return (
    <div className={`hidden ${SM_SPAN[itemCount % 2]} ${LG_SPAN[itemCount % 3]}`}>
      <Link
        href={contactHref({ askAbout: "việc chọn khóa học phù hợp" })}
        className="group flex h-full flex-col justify-center gap-3 rounded-2xl border-2 border-dashed border-blue/25 bg-cream p-8 text-blue transition-colors hover:border-blue/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow">
          <MessageCircle size={22} aria-hidden="true" />
        </span>
        <h3 className="font-display text-2xl font-bold leading-snug">Chưa biết chọn khóa nào?</h3>
        <p className="max-w-[46ch] text-sm font-medium leading-relaxed text-blue/75">
          Kể vài dòng về điều bạn đang quan tâm, Sunshine sẽ gọi lại và gợi ý khóa học phù hợp.
        </p>
        <span className="mt-1 text-sm font-bold underline decoration-yellow decoration-2 underline-offset-4">
          Nhờ tư vấn{" "}
          <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
            →
          </span>
        </span>
      </Link>
    </div>
  );
}
