import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { TripFilm } from "@/components/gallery/TripFilm";
import { JsonLd } from "@/components/seo/JsonLd";
import { PROGRAM_VIDEOS, localVideoSchema } from "@/lib/programVideos";
import { siteUrl } from "@/lib/siteUrl";
import { CELEBRATION_FILM } from "@/lib/tripFilms";

const JOURNEYS = [
  { slug: "chinh-phuc-fansipan-thang-12-2026", title: "Fansipan tháng 12/2026", note: "Có tiếng người trong đoàn" },
  { slug: "chinh-phuc-fansipan-noc-nha-dong-duong", title: "Chinh Phục Fansipan" },
  { slug: "kinabalu-gap-go-chinh-minh", title: "Kinabalu" },
  { slug: "off-chua-lanh-thang-6", title: "Off chữa lành" },
];

/** "PT65S" → "1:05" */
function clock(duration: string) {
  const seconds = Number(/^PT(\d+)S$/.exec(duration)?.[1] ?? 0);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const CELEBRATION_NOTE =
  "Ngày cả đoàn ngồi lại sau khi xuống núi: chia sẻ, nhận giấy chứng nhận, đêm gala và lửa trại.";

/** Phim ngày chúc mừng xem tại chỗ, rồi bốn video hành trình bấm vào sang trang chương trình (chưa bấm thì không tải video nào). */
export function JourneyVideos() {
  return (
    <section id="video" aria-labelledby="video-heading" className="scroll-mt-24 border-t border-blue/10 py-12 md:py-16">
      <h2 id="video-heading" className="font-display text-2xl font-bold text-blue md:text-4xl">
        Xem bằng video
      </h2>
      <JsonLd data={localVideoSchema(CELEBRATION_FILM, CELEBRATION_NOTE, siteUrl())} />
      <div className="mt-6 grid items-center gap-5 lg:grid-cols-[minmax(0,720px)_minmax(0,1fr)] lg:gap-10">
        <TripFilm film={CELEBRATION_FILM} length={clock(CELEBRATION_FILM.duration)} />
        <div>
          <h3 className="font-display text-xl font-bold leading-snug text-blue md:text-2xl">{CELEBRATION_FILM.title}</h3>
          <p className="mt-2 max-w-[48ch] leading-7 text-blue/75">{CELEBRATION_NOTE}</p>
        </div>
      </div>
      <h3 className="mt-12 font-display text-xl font-bold text-blue md:text-2xl">Từng hành trình</h3>
      <p className="mt-1 max-w-[60ch] text-blue/75">Khoảng một phút cho mỗi hành trình.</p>
      <ul className="mt-5 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {JOURNEYS.map(({ slug, title, note }) => {
          const video = PROGRAM_VIDEOS[slug];
          return (
            <li key={slug}>
              <Link href={`/programs/${slug}#program-video`} className="group block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-blue">
                <span className="relative block aspect-video overflow-hidden rounded-2xl bg-blue/10">
                  <Image
                    src={video.poster.replace(/\?.*$/, "")}
                    alt=""
                    fill
                    sizes={phoneDensityCap(88, "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 88vw")}
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-yellow text-blue shadow-lg">
                      <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill="currentColor">
                        <path d="M7 4.5v15l12.5-7.5z" />
                      </svg>
                    </span>
                  </span>
                  <span className="absolute bottom-2 right-2 rounded-md bg-blue px-2 py-0.5 text-sm font-semibold tabular-nums text-white">
                    <span className="sr-only">Độ dài </span>
                    {clock(video.duration)}
                  </span>
                </span>
                <span className="mt-3 block font-bold text-blue underline decoration-transparent decoration-2 underline-offset-4 transition group-hover:decoration-yellow">
                  <span className="sr-only">Xem video </span>
                  {title}
                </span>
                {note && <span className="mt-0.5 block text-sm text-blue/75">{note}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
