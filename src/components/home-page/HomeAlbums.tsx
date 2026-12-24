import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";

const COMMUNITY = "/images/programs/community/";

/** Bốn album tiêu biểu của /gallery (id khớp photoAlbums.ts; ghi tay để trang chủ không tải cả danh sách ảnh). */
const ALBUMS = [
  { id: "fansipan-thang-12-duong-leo", title: "Đường leo Fansipan", image: `${COMMUNITY}fansipan-t12-leo-nhay-reo-3x2.jpg` },
  { id: "fansipan-thang-12-dinh", title: "Đỉnh núi và biển mây", image: `${COMMUNITY}fansipan-t12-dinh-tuong-phat-giua-may-3x2.jpg` },
  { id: "fansipan-thang-12-gala", title: "Đêm Gala và lửa trại", image: `${COMMUNITY}fansipan-t12-gala-lua-trai-nam-tay-2x1.jpg` },
  { id: "kinabalu-thang-7", title: "Kinabalu, Malaysia", image: `${COMMUNITY}kinabalu-doan-dinh-cover-4x3.jpg` },
];

/** Dải album ảnh ngay dưới "Thư viện video", cùng nền để đọc như một phần tiếp nối. */
export function HomeAlbums() {
  return (
    <section aria-labelledby="home-albums-heading" className="bg-blue/5 pb-28">
      <div className="mx-auto max-w-[var(--page-w)] px-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-blue/10 pt-12">
          <h2 id="home-albums-heading" className="font-display text-2xl font-bold text-blue md:text-3xl">
            Xem lại bằng ảnh
          </h2>
          <Link
            href="/gallery"
            className="inline-block py-1.5 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
          >
            Cả thư viện ảnh&nbsp;→
          </Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {ALBUMS.map((album) => (
            <li key={album.id}>
              <Link
                href={`/gallery#${album.id}`}
                className="group block rounded-xl focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
              >
                <span className="relative block aspect-[3/2] overflow-hidden rounded-xl bg-blue/10">
                  <Image
                    src={album.image}
                    // Tên album ngay dưới ảnh đã là chữ của link.
                    alt=""
                    fill
                    sizes={phoneDensityCap(43.5, "(min-width: 1024px) 22vw, 43.5vw")}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </span>
                <span className="mt-3 block font-display text-sm font-bold text-blue decoration-yellow decoration-2 underline-offset-4 group-hover:underline sm:text-base">
                  {album.title}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
