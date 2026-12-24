import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/animation/Reveal";
import { programImageCaption } from "@/lib/programImageCaptions";

const COMMUNITY = "/images/programs/community/";

/** Ảnh thật từ các chương trình; mỗi ảnh dẫn tới đúng chương trình của nó. Ảnh đầu là ô lớn. */
const MOMENTS = [
  { file: "fansipan-t12-dinh-ca-doan-gallery-4x3.jpg", label: "Fansipan, tháng 12/2026", href: "/programs/chinh-phuc-fansipan-thang-12-2026#program-diary" },
  { file: "kinabalu-doan-dinh-cover-4x3.jpg", label: "Kinabalu, tháng 7/2026", href: "/programs/kinabalu-gap-go-chinh-minh#program-diary" },
  { file: "off-chua-lanh-doan-suoi-cover-4x3.jpg", label: "Off chữa lành", href: "/programs/off-chua-lanh-thang-6" },
  { file: "fansipan-doan-chum-tay-gallery-4x3.jpg", label: "Fansipan, tháng 8/2026", href: "/programs/chinh-phuc-fansipan-noc-nha-dong-duong#program-diary" },
  { file: "trai-he-thieu-nhi-cover-4x3.jpg", label: "Trại hè", href: "/programs/trai-he-khai-tam-2027" },
];

export function StoriesMoments() {
  return (
    <section aria-labelledby="stories-moments-heading" className="overflow-x-clip bg-cream px-6 py-20 md:py-24">
      <div className="mx-auto max-w-[var(--page-w)]">
        <Reveal direction="up">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 id="stories-moments-heading" className="font-display text-3xl font-bold text-blue md:text-5xl">
              Những ngày đi cùng nhau
            </h2>
            <Link
              href="/gallery"
              className="inline-block py-1 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue"
            >
              Xem cả thư viện ảnh&nbsp;→
            </Link>
          </div>
        </Reveal>
        <Reveal direction="up">
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {MOMENTS.map((moment, index) => (
              <li key={moment.file} className={index === 0 ? "col-span-2 lg:row-span-2" : ""}>
                <Link
                  href={moment.href}
                  className="group block h-full rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-blue"
                >
                  <figure className="flex h-full flex-col">
                    <div className={`relative overflow-hidden rounded-2xl bg-blue/10 aspect-[4/3] ${index === 0 ? "lg:aspect-auto lg:flex-1" : ""}`}>
                      <Image
                        src={`${COMMUNITY}${moment.file}`}
                        alt={programImageCaption(moment.file) ?? moment.label}
                        fill
                        sizes={index === 0 ? phoneDensityCap(89, "(min-width: 1440px) 640px, (min-width: 1024px) 48vw, calc(100vw - 43px)") : phoneDensityCap(43, "(min-width: 1024px) 24vw, calc(50vw - 27px)")}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    </div>
                    <figcaption className="mt-2 text-sm font-semibold text-blue">{moment.label}</figcaption>
                  </figure>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
