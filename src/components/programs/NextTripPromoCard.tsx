import Link from "next/link";
import { Mountain } from "@/lib/icons";
import { contactHref } from "@/lib/contactHref";

// Số cột còn trống ở hàng cuối (lưới 2 cột từ sm, 3 cột từ xl, khớp ProgramGrid).
const SM_SPAN = ["sm:col-span-2", "sm:col-span-1"] as const;
const XL_SPAN = ["", "xl:col-span-2", "xl:col-span-1"] as const;

/** Ô cuối nhóm "Sắp diễn ra": chưa có lịch leo núi mới nên mời để lại thông tin. Hàng đã đủ 3 thẻ thì không cần.
 *  itemCount = 0 (lọc "Leo núi" mà chưa có chuyến sắp tới): đứng riêng thành một khối trên nhóm "Đã diễn ra". */
export default function NextTripPromoCard({ itemCount }: { itemCount: number }) {
  if (itemCount > 0 && itemCount % 3 === 0) return null;
  return (
    <div className={itemCount > 0 ? `${SM_SPAN[itemCount % 2]} ${XL_SPAN[itemCount % 3]}` : undefined}>
      <Link
        href={contactHref({ concern: "chuyen_di_trai_nghiem", askAbout: "chuyến leo núi tiếp theo" })}
        className="group flex h-full flex-col justify-center gap-3 rounded-2xl border-2 border-dashed border-blue/25 bg-cream p-6 text-blue transition-colors hover:border-blue/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 md:p-8"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow">
          <Mountain size={22} />
        </span>
        <h3 className="font-display text-2xl font-bold leading-snug">Chờ chuyến leo núi tiếp theo?</h3>
        <p className="text-sm font-medium leading-relaxed text-blue/75">
          Lịch chuyến mới sẽ được cập nhật sớm. Để lại thông tin, Sunshine sẽ báo bạn ngay khi mở đăng ký.
        </p>
        <span className="mt-1 text-sm font-bold underline decoration-yellow decoration-2 underline-offset-4">
          Nhận thông báo{" "}
          <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
            →
          </span>
        </span>
      </Link>
    </div>
  );
}
