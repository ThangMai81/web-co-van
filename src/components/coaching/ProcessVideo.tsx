"use client";

import { useRef, useState } from "react";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { Reveal } from "@/components/animation/Reveal";

export function ProcessVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    v.controls = true;
    void v.play();
    // Nút phát biến mất khi video chạy: chuyển focus sang video (đã có thanh điều khiển) để người dùng bàn phím
    // không bị rơi focus về đầu trang và điều khiển được ngay (Space tạm dừng).
    v.focus({ preventScroll: true });
  };

  return (
    <section aria-labelledby="process-video-title" className="bg-white px-6 pb-16 pt-4 md:pb-24 xl:px-8">
      <div className="mx-auto max-w-[var(--page-w)]">
        <Reveal direction="up">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-2 font-mono text-sm font-bold uppercase tracking-[.18em] text-[#8a6300]">Xem trong 47 giây</p>
                <h2 id="process-video-title" className="font-display text-2xl font-bold text-blue md:text-3xl">
                  Hành trình đồng hành, từ lời nhắn đầu tiên
                </h2>
              </div>
            </div>

            <div className="group relative mx-auto w-full max-w-[calc((100svh-5rem)*16/9)] aspect-video overflow-hidden rounded-3xl border border-blue/10 bg-blue shadow-[0_24px_60px_rgba(20,40,80,.18)]">
              <LazyVideo
                videoRef={videoRef}
                src="/videos/quy-trinh-dong-hanh.mp4"
                playsInline
                className="h-full w-full object-cover"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onEnded={() => setPlaying(false)}
              />
              {!playing && (
                <button
                  type="button"
                  onClick={play}
                  aria-label="Phát video quy trình đồng hành"
                  className="absolute inset-0 grid place-items-center bg-gradient-to-t from-blue/70 via-blue/10 to-transparent focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-yellow"
                >
                  <span className="relative grid h-20 w-20 place-items-center rounded-full bg-yellow text-blue shadow-2xl transition-transform duration-500 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-white">
                    <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-yellow/40 motion-reduce:animate-none" />
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="relative ml-1">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="absolute inset-x-4 bottom-3 text-center font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-white/85 sm:inset-x-auto sm:bottom-5 sm:left-6 sm:text-xs sm:tracking-[0.2em]">
                    Quy trình đồng hành<span className="max-sm:hidden"> · Sunshine Center</span>
                  </span>
                </button>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
