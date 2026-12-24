import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { Camera } from "@/lib/icons";

// Số cột còn trống ở hàng cuối: lưới 2 cột (sm) và 3 cột (xl), khớp ProgramGrid.
const SM_SPAN = ["sm:col-span-2", "sm:col-span-1"] as const;
const XL_SPAN = ["xl:col-span-3", "xl:col-span-2", "xl:col-span-1"] as const;

/** Ô cuối nhóm "Đã diễn ra": lấp chỗ trống bên cạnh các thẻ chương trình và dẫn sang Thư viện ảnh. */
export default function GalleryPromoCard({ itemCount }: { itemCount: number }) {
  return (
    <div className={`@container ${SM_SPAN[itemCount % 2]} ${XL_SPAN[itemCount % 3]}`}>
      <Link
        href="/gallery"
        className="group flex h-full flex-col overflow-hidden rounded-2xl bg-blue text-white transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue/20 motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2 @xl:flex-row"
      >
        <div className="flex flex-1 flex-col justify-center gap-3 p-6 @xl:p-8">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow text-blue">
            <Camera size={22} />
          </span>
          <h3 className="font-display text-2xl font-bold leading-snug">Thư viện ảnh các chuyến đi</h3>
          <p className="text-sm font-medium leading-relaxed text-white/80">
            Fansipan, Kinabalu, trại hè và những ngày ở bên nhau, qua ảnh thật của đoàn.
          </p>
          <span className="mt-1 text-sm font-bold text-yellow">
            Xem ảnh{" "}
            <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none">
              →
            </span>
          </span>
        </div>
        <div className="relative min-h-52 @xl:w-3/5">
          <Image
            src="/images/programs/community/fansipan-t12-leo-tam-nguoi-truoc-nui-3x2.jpg"
            alt=""
            fill
            sizes={phoneDensityCap(89, "(min-width: 1280px) 498px, (min-width: 640px) 60vw, calc(100vw - 3rem)")}
            className="object-cover"
          />
        </div>
      </Link>
    </div>
  );
}
