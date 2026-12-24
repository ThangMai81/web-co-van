import { youtubeVideoId } from "@/lib/programLabels";
import { LazyVideo } from "@/components/ui/LazyVideo";
import YouTubeFacade from "@/components/ui/YouTubeFacade";
import type { ProgramLocalVideo } from "@/lib/programVideos";

export default function ProgramVideo({
  url,
  local,
  programTitle,
}: {
  url?: string;
  local?: ProgramLocalVideo;
  programTitle?: string;
}) {
  const youtubeId = url ? youtubeVideoId(url) : null;

  return (
    <div className="mx-auto w-full max-w-[calc((100svh-5rem)*16/9)] mt-8 overflow-hidden rounded-xl border border-blue/15 shadow-md shadow-blue/5">
      {youtubeId ? (
        // Chỉ tải trình phát YouTube khi khách bấm Phát (xem YouTubeFacade).
        <YouTubeFacade
          videoId={youtubeId}
          title={programTitle ? `Video chương trình ${programTitle}` : "Video chương trình"}
          playLabel={programTitle ? `Phát video chương trình ${programTitle}` : "Phát video chương trình"}
        />
      ) : url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="flex aspect-video w-full items-center justify-center bg-blue/5 font-bold text-blue hover:bg-blue/10"
        >
          Xem video chương trình <span aria-hidden="true">→</span>
          <span className="sr-only"> (mở trong thẻ mới)</span>
        </a>
      ) : local ? (
        <LazyVideo
          src={local.src}
          poster={local.poster}
          title={local.title}
          aria-label={local.title}
          controls
          playsInline
          className="aspect-video w-full bg-black object-cover"
        >
          {local.captions && <track kind="captions" src={local.captions} srcLang="vi" label="Tiếng Việt" default />}
        </LazyVideo>
      ) : null}
    </div>
  );
}
