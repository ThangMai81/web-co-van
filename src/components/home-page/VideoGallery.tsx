"use client";

import { phoneDensityCap } from "@/lib/imageSizes";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import VideoModal from "./VideoModal";
import styles from "./VideoGallery.module.css";
import type { GalleryVideo, Video } from "@/types/video";
import { PROGRAM_VIDEOS } from "@/lib/programVideos";
import { SUMMIT_FILM } from "@/lib/tripFilms";

/** Chuyến mới nhất: video nằm sẵn trên web (chưa có trên YouTube), đứng ngay sau video nổi bật. */
const LATEST_TRIP_VIDEOS: GalleryVideo[] = [
  {
    _id: "fansipan-thang-12-2026-cham-dinh",
    title: "Khoảnh khắc chạm đỉnh Fansipan",
    place: "Lào Cai · Tháng 12/2026",
    durationLabel: "02:03",
    file: SUMMIT_FILM,
  },
  {
    _id: "fansipan-thang-12-2026",
    title: "Chinh phục Fansipan, tháng 12/2026",
    place: "Lào Cai · Núi Fansipan",
    durationLabel: "01:05",
    file: PROGRAM_VIDEOS["chinh-phuc-fansipan-thang-12-2026"],
  },
];

/**
 * Ảnh bìa thay cho ảnh YouTube tự chọn khi ảnh đó không dùng được.
 * "Slogan của Sunshine": YouTube chỉ có khung đen với chữ cụt "xuất c…" hoặc hai cảnh chồng nhau,
 * nên dùng ảnh bình minh trên đỉnh Fansipan (ảnh thật của đoàn, tháng 12/2026).
 */
const COVER_OVERRIDES: Readonly<Record<string, string>> = {
  "vrbl-aYmPkM": "/images/programs/community/fansipan-t12-dinh-binh-minh-bien-may-2x1.jpg",
};

function PlayIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

/**
 * Số cột (trên lưới 4 cột desktop) mà mỗi thẻ chiếm, để hàng cuối không bị
 * hở ô trống dù số video là bao nhiêu. Thẻ đầu tiên là thẻ nổi bật.
 */
function lgSpan(index: number, total: number): 1 | 2 | 4 {
  if (index === 0) return 2;
  if (total >= 5) {
    const trailing = (total - 5) % 4;
    const firstTrailing = total - trailing;
    if (trailing === 0 || index < firstTrailing) return 1;
    if (trailing === 1) return 4;
    if (trailing === 2) return 2;
    return index === firstTrailing ? 2 : 1;
  }
  // Ít hơn 5 video: thẻ nổi bật chỉ cao 1 hàng, 2 ô bên cạnh.
  const small = total - 1;
  if (small === 1) return 2;
  if (small === 3 && index === 3) return 4;
  return 1;
}

function withLatestTrip(list: Video[]): GalleryVideo[] {
  return list.length ? [list[0], ...LATEST_TRIP_VIDEOS, ...list.slice(1)] : [];
}

export function VideoGallery({ initialVideos }: { initialVideos: Video[] | null }) {
  // null = đang tải: vẫn giữ chỗ cho mục #videos để nút "Xem video" ở hero luôn có chỗ để nhảy tới.
  const [loadedVideos, setVideos] = useState<GalleryVideo[] | null>(() =>
    initialVideos ? withLatestTrip(initialVideos) : null,
  );
  const videos = loadedVideos ?? [];
  const [activeVideo, setActiveVideo] = useState<GalleryVideo | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  // Video không có ảnh HD (maxresdefault trả 404) → thẻ nổi bật quay về sddefault.
  const [missingHdThumbs, setMissingHdThumbs] = useState<ReadonlySet<string>>(() => new Set());
  // Thẻ đã mở video — giữ trong state (không đọc ref lúc render) để trả focus khi đóng.
  const [activeTrigger, setActiveTrigger] = useState<HTMLButtonElement | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const closeVideo = useCallback(() => setActiveVideo(null), []);

  useEffect(() => {
    if (initialVideos) return;
    fetch("/site-api/videos")
      .then((res) => res.json())
      .then((json) => {
        setVideos(withLatestTrip(json.data ?? []));
      })
      .catch(() => setVideos([]));
  }, [initialVideos]);

  // Mở thẳng link /#videos: trình duyệt cuộn trước khi danh sách video tải xong, nên cuộn lại khi đã có.
  useEffect(() => {
    if (!loadedVideos?.length || window.location.hash !== "#videos") return;
    sectionRef.current?.scrollIntoView({ block: "start" });
  }, [loadedVideos]);

  // Hiệu ứng xuất hiện khi cuộn tới (chỉ bật khi có video để hiển thị).
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || videos.length === 0) return;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") return;

    el.dataset.armed = "true";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          el.dataset.visible = "true";
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [videos.length]);

  if (loadedVideos === null) {
    // Giữ chỗ gần bằng chiều cao thật (đo 22/12, 7 video: ~1.320px điện thoại, ~1.390px 640, ~1.330px 768, ~1.035px 1024,
    // ~1.175px từ 1280) để phần bên dưới không bị đẩy xuống ~850px khi danh sách về. Đặt thấp hơn một chút:
    // ít video hơn thì trang chỉ co lại nhẹ.
    return (
      <section
        id="videos"
        aria-busy="true"
        className="min-h-[1250px] bg-blue/5 py-28 sm:min-h-[1360px] md:min-h-[1300px] lg:min-h-[980px] xl:min-h-[1100px]"
      />
    );
  }
  if (videos.length === 0) return null;

  return (
    <section ref={sectionRef} id="videos" className={`${styles.section} bg-blue/5 py-28`}>
      <div className="mx-auto max-w-[var(--page-w)] px-6">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div
              className={`${styles.headingRise} mb-4 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-[#8a6300]`}
            >
              <span className={`${styles.kickerLine} block h-px w-6 bg-yellow`} />
              Thư viện video
            </div>
            <h2
              className={`${styles.headingRise} font-display text-4xl font-bold text-blue`}
              style={{ "--d": "120ms" } as CSSProperties}
            >
              Nhật ký hành trình
            </h2>
          </div>
          <p
            className={`${styles.headingRise} max-w-[42ch] text-sm leading-relaxed text-blue/70`}
            style={{ "--d": "240ms" } as CSSProperties}
          >
            Những khoảnh khắc thật từ các chuyến đi và buổi học — bấm vào một
            video để xem lại hành trình.
          </p>
        </div>

        <div className={styles.grid}>
          {videos.map((v, index) => {
            const featured = index === 0;
            const span = lgSpan(index, videos.length);
            const tall = featured && videos.length >= 5;
            // Thẻ nổi bật rộng ~620px: dùng ảnh HD 1280×720 (16:9, không viền đen) cho nét; sddefault chỉ 640px.
            const youtubeId = v.youtubeId;
            const cover = v.file?.poster ?? (youtubeId ? COVER_OVERRIDES[youtubeId] : undefined);
            const hdThumb = featured && !cover && !!youtubeId && !missingHdThumbs.has(youtubeId);
            return (
              <button
                key={v._id}
                type="button"
                aria-haspopup="dialog"
                // Đọc theo thứ tự tự nhiên (tên → nơi → thời lượng) thay vì thứ tự hiển thị "00:25 Nổi bật Trại hè 2026…".
                aria-label={`Phát video: ${v.title}${v.place ? `, ${v.place}` : ""}${v.durationLabel ? `, dài ${v.durationLabel}` : ""}`}
                onClick={(event) => {
                  setActiveTrigger(event.currentTarget);
                  const thumbnail = event.currentTarget.querySelector<HTMLElement>("[data-video-thumbnail]");
                  setOriginRect(thumbnail?.getBoundingClientRect() ?? null);
                  setActiveVideo(v);
                }}
                className={`${styles.card} ${featured ? styles.featured : ""} ${tall ? styles.tall : ""} ${span === 4 ? styles.wide : ""} group`}
                style={{ "--d": `${200 + index * 120}ms`, "--lg-span": span } as CSSProperties}
              >
                <div data-video-thumbnail className={styles.thumb}>
                  {/* Ảnh thumbnail YouTube có sẵn miễn phí theo đúng video ID, không cần tự upload riêng.
                      sddefault là ảnh 4:3 có viền đen trên/dưới (video 16:9): khung bọc cao thêm 1/3 để viền đen
                      luôn nằm ngoài vùng hiển thị — thẻ nổi bật cao hơn 16:9 nên trước đây lộ dải đen phía trên. */}
                  <span aria-hidden="true" className={hdThumb || cover ? styles.thumbFrame : styles.letterboxCrop}>
                    <Image
                      src={cover ?? `https://i.ytimg.com/vi/${v.youtubeId}/${hdThumb ? "maxresdefault" : "sddefault"}.jpg`}
                      onError={hdThumb ? () => setMissingHdThumbs((prev) => new Set(prev).add(youtubeId)) : undefined}
                      // Tên video đã là chữ trong nút: alt rỗng để máy đọc màn hình không đọc tên 2 lần.
                      alt=""
                      fill
                      // Khớp bố cục thật: điện thoại 2 cột (chỉ thẻ nổi bật và thẻ toàn hàng trải hết bề ngang),
                      // 640–1023px mỗi thẻ 1/2 (thẻ nổi bật trải cả hàng khi số video lẻ), từ 1024px thẻ nổi bật 1/2, thẻ toàn hàng 4/4, còn lại 1/4.
                      sizes={phoneDensityCap(
                        featured || span === 4 || (index === videos.length - 1 && index % 2 === 1) ? 88 : 57,
                        featured
                          ? `(min-width: 1024px) 50vw, ${videos.length % 2 === 1 ? "100vw" : "(min-width: 640px) 50vw, 100vw"}`
                          : span === 4
                            ? "(min-width: 1024px) 100vw, (min-width: 640px) 50vw, 100vw"
                            : span === 2
                              ? "(min-width: 1440px) 616px, 48vw"
                              : "(min-width: 1024px) 25vw, 43.5vw",
                      )}
                      className={`${styles.thumbImg} object-cover`}
                    />
                  </span>
                  <span aria-hidden="true" className={styles.shade} />
                  {v.durationLabel && (
                    <span className={styles.duration}>{v.durationLabel}</span>
                  )}
                  <span className={styles.play}>
                    <PlayIcon size={featured ? 26 : 16} />
                  </span>
                  {featured && (
                    <span className={styles.featuredCaption}>
                      <span className={styles.featuredTag}>Nổi bật</span>
                      <span className={`${styles.title} block w-fit font-display text-2xl font-bold leading-snug md:text-3xl`}>
                        {v.title}
                      </span>
                      {v.place && (
                        <span className="mt-1 block text-sm font-medium text-white/75">
                          {v.place}
                        </span>
                      )}
                    </span>
                  )}
                </div>
                {!featured && (
                  <div className="mt-3">
                    <span className={`${styles.title} font-display text-sm font-bold text-blue`}>
                      {v.title}
                    </span>
                    {v.place && (
                      <div className="mt-0.5 text-xs font-medium text-blue/70">
                        {v.place}
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Đưa thẳng ra <body>: mục này có isolation riêng nên hộp video nằm dưới thanh menu, nút Đóng bị che. */}
      {activeVideo &&
        createPortal(
          <VideoModal
            video={activeVideo}
            originRect={originRect}
            returnFocusElement={activeTrigger}
            onClose={closeVideo}
          />,
          document.body,
        )}
    </section>
  );
}
