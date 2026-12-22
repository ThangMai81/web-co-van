import Image from "next/image";
import type { ProgramDiary as Diary } from "@/lib/programDiaries";

/** "Nhật ký hành trình": các chặng của một chuyến đi đã diễn ra, kèm ảnh thật và vài con số tổng hợp. */
export default function ProgramDiary({ diary }: { diary: Diary }) {
  return (
    <div className="mx-auto max-w-4xl">
      <h2
        id="program-diary-heading"
        className="flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-blue/70"
      >
        <span aria-hidden="true" className="block h-px w-8 bg-yellow" />
        Nhật ký hành trình
      </h2>
      <p className="mt-4 max-w-[60ch] font-editorial text-xl font-semibold leading-snug text-blue md:text-2xl">
        {diary.intro}
      </p>

      {diary.stats.length > 0 && (
        <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {diary.stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col rounded-2xl bg-white px-4 py-5 shadow-[0_20px_40px_-32px_rgb(20_40_80/0.5)] ring-1 ring-blue/5"
            >
              <dt className="order-last mt-1 text-sm leading-snug text-blue/75">{stat.label}</dt>
              <dd className="font-display text-2xl font-bold text-blue md:text-3xl">{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <ol className="relative mt-12 space-y-12 border-l-2 border-yellow/60 pl-6 md:pl-10">
        {diary.chapters.map((chapter) => (
          <li key={chapter.title} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[calc(1.5rem+7px)] top-1 h-3 w-3 rounded-full bg-yellow ring-4 ring-cream md:-left-[calc(2.5rem+7px)]"
            />
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8a6300]">{chapter.label}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-blue md:text-3xl">{chapter.title}</h3>
            <p className="mt-3 max-w-[62ch] leading-relaxed text-blue/80">{chapter.text}</p>
            {chapter.images.length > 0 && (
              <div className={`mt-5 grid gap-3 ${chapter.images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {chapter.images.map((image, index) => {
                  // Số ảnh lẻ: ảnh đầu trải hết chiều ngang, các ảnh sau xếp hai cột.
                  const wide = chapter.images.length === 1 || (chapter.images.length % 2 === 1 && index === 0);
                  return (
                  <figure
                    key={image.src}
                    className={`relative aspect-[2/1] overflow-hidden rounded-2xl bg-blue/10 shadow-md shadow-blue/10 ${wide ? "sm:col-span-2" : ""}`}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes={wide ? "(min-width: 896px) 52rem, 90vw" : "(min-width: 896px) 26rem, (min-width: 640px) 45vw, 90vw"}
                      className="object-cover"
                    />
                  </figure>
                  );
                })}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
