"use client";

import Image from "next/image";
import { useState } from "react";
import { phoneDensityCap } from "@/lib/imageSizes";
import { videoSrcForScreen } from "@/lib/phoneVideo";
import type { ProgramLocalVideo } from "@/lib/programVideos";

/** Phim xem ngay tại chỗ: lúc đầu chỉ có ảnh bìa, bấm phát mới tạo thẻ video và tải file. */
export function TripFilm({ film, length }: { film: ProgramLocalVideo; length: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-blue">
      {playing ? (
        <video
          // Nút phát vừa biến mất: đưa focus sang video để bàn phím điều khiển được ngay.
          ref={(node) => node?.focus({ preventScroll: true })}
          controls
          autoPlay
          playsInline
          poster={film.poster}
          aria-label={film.title}
          className="h-full w-full bg-black"
        >
          <source src={videoSrcForScreen(film.src)} type="video/mp4" />
          {film.captions && <track kind="captions" src={film.captions} srcLang="vi" label="Tiếng Việt" default />}
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Phát video: ${film.title}, dài ${length}`}
          className="group absolute inset-0 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-yellow"
        >
          <Image
            src={film.poster}
            alt=""
            fill
            sizes={phoneDensityCap(88, "(min-width: 1024px) 720px, 92vw")}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-yellow text-blue shadow-lg">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
            </span>
          </span>
          <span aria-hidden="true" className="absolute bottom-3 right-3 rounded-md bg-blue px-2 py-0.5 text-sm font-semibold tabular-nums text-white">
            {length}
          </span>
        </button>
      )}
    </div>
  );
}
