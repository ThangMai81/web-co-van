"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./HomeHeroBackdrop.module.css";

const VIDEO_SOURCE = "/videos/home-fansipan-0147-loop.mp4";
// Bản 540p nhẹ hơn (~1,5 MB thay vì 2 MB) cho màn hình điện thoại.
const MOBILE_VIDEO_SOURCE = "/videos/home-fansipan-0147-loop-540.mp4";
const SMALL_SCREEN_QUERY = "(max-width: 767px)";
// Điện thoại cầm dọc chỉ thấy một dải dọc của video ngang (object-position 80%): dùng bản đã cắt sẵn dải đó
// (x 444–849 của khung 960×540, vừa mọi tỉ lệ dọc tới 3:4) — 0,64MB thay vì 1,4MB, cùng cảnh quay.
const MOBILE_PORTRAIT_VIDEO_SOURCE = "/videos/home-fansipan-0147-loop-540-portrait.mp4";
const PORTRAIT_SMALL_SCREEN_QUERY = "(max-width: 767px) and (max-aspect-ratio: 3/4)";
const POSTER_SOURCE = "/images/home-fansipan-0147-poster.webp";
const SECTION_CONTROL_SIZE_REM = 2.75;
const SECTION_CONTROL_INSET_REM = 1;
const HEADER_BOTTOM_PX = 74;
const HOME_PARALLAX_MEDIA_TRAVEL_PX = 24;
const subscribeNever = () => () => {};
const HOME_PARALLAX_LIGHT_TRAVEL_PX = 10;
const HOME_PARALLAX_ROOT_MARGIN = "150px 0px";
const HOME_PARALLAX_MEDIA_OFFSET_PROPERTY = "--home-hero-media-offset";
const HOME_PARALLAX_MEDIA_SCALE_PROPERTY = "--home-hero-media-scale";
const HOME_PARALLAX_LIGHT_OFFSET_PROPERTY = "--home-hero-light-offset";

type PlaybackParticipant = {
  eligible: boolean;
  visibilityRatio: number;
};

const playbackParticipants = new Map<HTMLVideoElement, PlaybackParticipant>();
const playbackSubscribers = new Set<() => void>();
let activePlaybackVideo: HTMLVideoElement | null = null;

function selectActivePlaybackVideo() {
  let bestEligibleVideo: HTMLVideoElement | null = null;
  let bestEligibleRatio = -1;
  for (const [video, state] of playbackParticipants) {
    if (!state.eligible) continue;
    if (
      state.visibilityRatio > bestEligibleRatio ||
      (state.visibilityRatio === bestEligibleRatio &&
        video === activePlaybackVideo)
    ) {
      bestEligibleVideo = video;
      bestEligibleRatio = state.visibilityRatio;
    }
  }

  return bestEligibleVideo;
}

function publishActivePlaybackVideo(nextVideo: HTMLVideoElement | null) {
  if (activePlaybackVideo === nextVideo) return;

  const previousVideo = activePlaybackVideo;
  activePlaybackVideo = nextVideo;
  if (previousVideo && previousVideo !== nextVideo) previousVideo.pause();
  playbackSubscribers.forEach((subscriber) => subscriber());
}

function updatePlaybackParticipant(
  video: HTMLVideoElement,
  eligible: boolean,
  visibilityRatio = 0,
) {
  const currentState = playbackParticipants.get(video);
  if (
    currentState?.eligible === eligible &&
    currentState.visibilityRatio === visibilityRatio
  ) {
    return;
  }

  playbackParticipants.set(video, { eligible, visibilityRatio });
  publishActivePlaybackVideo(selectActivePlaybackVideo());
}

function removePlaybackParticipant(video: HTMLVideoElement) {
  if (!playbackParticipants.delete(video)) return;
  publishActivePlaybackVideo(selectActivePlaybackVideo());
}

function subscribeToPlaybackChanges(subscriber: () => void) {
  playbackSubscribers.add(subscriber);
  return () => {
    playbackSubscribers.delete(subscriber);
  };
}

function getActivePlaybackVideo() {
  return activePlaybackVideo;
}

function getServerPlaybackVideo() {
  return null;
}

type HomeHeroBackdropProps = {
  variant?: "home" | "coaching";
  videoSource?: string;
  /** Bản video nhẹ hơn cho màn hình nhỏ (dưới 768px). */
  mobileVideoSource?: string;
  /** Bản cắt sẵn dải dọc cho điện thoại cầm dọc (cùng cách cắt với MOBILE_PORTRAIT_VIDEO_SOURCE). */
  portraitVideoSource?: string;
  posterSource?: string;
  controlPlacement?: "viewport" | "section-bottom";
  homeBloomActive?: boolean;
  homeParallaxEnabled?: boolean;
  onHomeBloomEligibilityChange?: (allowed: boolean) => void;
  onEntryMotionAllowedChange?: (allowed: boolean) => void;
  onMotionActiveChange?: (active: boolean) => void;
  onMotionPause?: () => void;
};

type NavigatorWithConnection = Navigator & {
  connection?: EventTarget & { saveData?: boolean };
};

function isAbortError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "AbortError"
  );
}

function subscribeToPreference(
  query: MediaQueryList | undefined,
  listener: () => void,
) {
  if (!query) return () => undefined;

  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }

  query.addListener(listener);
  return () => query.removeListener(listener);
}

function subscribeToSmallScreen(listener: () => void) {
  return subscribeToPreference(window.matchMedia?.(SMALL_SCREEN_QUERY), listener);
}

function getSmallScreen() {
  return window.matchMedia?.(SMALL_SCREEN_QUERY).matches ?? false;
}

function getServerSmallScreen() {
  return false;
}

function subscribeToPortraitSmallScreen(listener: () => void) {
  return subscribeToPreference(window.matchMedia?.(PORTRAIT_SMALL_SCREEN_QUERY), listener);
}

function getPortraitSmallScreen() {
  return window.matchMedia?.(PORTRAIT_SMALL_SCREEN_QUERY).matches ?? false;
}

export function HomeHeroBackdrop({
  variant = "home",
  videoSource: desktopVideoSource = VIDEO_SOURCE,
  mobileVideoSource,
  portraitVideoSource,
  posterSource = POSTER_SOURCE,
  controlPlacement = "viewport",
  homeBloomActive = false,
  homeParallaxEnabled = false,
  onHomeBloomEligibilityChange,
  onEntryMotionAllowedChange,
  onMotionActiveChange,
  onMotionPause,
}: HomeHeroBackdropProps) {
  const smallScreen = useSyncExternalStore(
    subscribeToSmallScreen,
    getSmallScreen,
    getServerSmallScreen,
  );
  const portraitSmallScreen = useSyncExternalStore(
    subscribeToPortraitSmallScreen,
    getPortraitSmallScreen,
    getServerSmallScreen,
  );
  const smallScreenSource =
    (portraitSmallScreen ? portraitVideoSource : undefined) ??
    mobileVideoSource ??
    (desktopVideoSource === VIDEO_SOURCE
      ? portraitSmallScreen
        ? MOBILE_PORTRAIT_VIDEO_SOURCE
        : MOBILE_VIDEO_SOURCE
      : undefined);
  const videoSource =
    smallScreen && smallScreenSource ? smallScreenSource : desktopVideoSource;
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Bản sao phần tử video trong state để render so sánh mà không đọc ref (ref callback được phép setState).
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const attachVideo = useCallback((element: HTMLVideoElement | null) => {
    videoRef.current = element;
    setVideoElement(element);
  }, []);
  const activeVideo = useSyncExternalStore(
    subscribeToPlaybackChanges,
    getActivePlaybackVideo,
    getServerPlaybackVideo,
  );
  const firstFrameTimerRef = useRef<number | null>(null);
  const playbackAttemptRef = useRef(0);
  const resumeTimeRef = useRef<number | null>(null);
  const failedRef = useRef(false);
  const requiresSectionControlVisibility =
    variant === "coaching" && controlPlacement === "section-bottom";
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [motionPreferenceReady, setMotionPreferenceReady] = useState(false);
  // false ở HTML từ server và lần hydrate đầu; sau đó đọc thẳng khả năng của trình duyệt (không setState trong effect).
  const intersectionObserverAvailable = useSyncExternalStore(
    subscribeNever,
    () => typeof IntersectionObserver !== "undefined",
    () => false,
  );
  const [stageInView, setStageInView] = useState(false);
  const [stageVisibilityReady, setStageVisibilityReady] = useState(false);
  const [stageVisibilityRatio, setStageVisibilityRatio] = useState(0);
  const [sectionControlVisible, setSectionControlVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  // Bản "coaching" là nền của các mục nằm sâu dưới trang: ảnh poster (200–350 KB) chỉ tải khi mục sắp vào
  // màn hình, không tải ngay lúc mở trang. Bản "home" là hero đầu trang nên vẫn tải ngay.
  const defersPoster = variant === "coaching";
  const [posterNear, setPosterNear] = useState(false);
  const showPoster = !defersPoster || posterNear;
  const [userPaused, setUserPaused] = useState(false);
  const [videoMetadataReady, setVideoMetadataReady] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const controlAccessible =
    !requiresSectionControlVisibility || sectionControlVisible;
  const playbackEligible =
    motionAllowed &&
    stageInView &&
    pageVisible &&
    !mediaFailed;

  const clearFirstFrameTimer = useCallback(() => {
    if (firstFrameTimerRef.current === null) return;
    window.clearTimeout(firstFrameTimerRef.current);
    firstFrameTimerRef.current = null;
  }, []);

  const showPosterFallback = useCallback(() => {
    if (failedRef.current) return;
    failedRef.current = true;
    onEntryMotionAllowedChange?.(false);
    playbackAttemptRef.current += 1;
    clearFirstFrameTimer();
    setMediaFailed(true);
    setMediaReady(false);
    setVideoMetadataReady(false);
    setVideoStarted(false);
    resumeTimeRef.current = null;

    const video = videoRef.current;
    if (!video) return;
    updatePlaybackParticipant(video, false);
    video.pause();
    video.removeAttribute("src");
    video.load();
  }, [clearFirstFrameTimer, onEntryMotionAllowedChange]);

  const requestVideoPlay = useCallback(
    (video: HTMLVideoElement) => {
      if (activePlaybackVideo !== video || !video.paused) return;
      const attempt = ++playbackAttemptRef.current;
      const handleRejection = (error: unknown) => {
        if (playbackAttemptRef.current !== attempt || isAbortError(error)) {
          return;
        }
        showPosterFallback();
      };

      try {
        void video.play().then(() => {
          if (
            playbackAttemptRef.current !== attempt ||
            activePlaybackVideo !== video
          ) {
            video.pause();
          }
        }).catch(handleRejection);
      } catch (error) {
        handleRejection(error);
      }
    },
    [showPosterFallback],
  );

  const pauseVideo = useCallback((video: HTMLVideoElement) => {
    playbackAttemptRef.current += 1;
    video.pause();
  }, []);

  const markMediaReady = useCallback(() => {
    if (failedRef.current) return;
    clearFirstFrameTimer();
    setMediaReady(true);
  }, [clearFirstFrameTimer]);

  useEffect(() => {
    const reducedMotion =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : undefined;
    const reducedData =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-data: reduce)")
        : undefined;
    const connection = (navigator as NavigatorWithConnection).connection;
    const updateMotionPermission = () => {
      const allowed =
        !reducedMotion?.matches &&
          !reducedData?.matches &&
          connection?.saveData !== true;
      setMotionAllowed(allowed);
      setMotionPreferenceReady(true);
    };

    updateMotionPermission();
    const removeMotionListener = subscribeToPreference(
      reducedMotion,
      updateMotionPermission,
    );
    const removeDataListener = subscribeToPreference(
      reducedData,
      updateMotionPermission,
    );
    connection?.addEventListener("change", updateMotionPermission);

    return () => {
      removeMotionListener();
      removeDataListener();
      connection?.removeEventListener("change", updateMotionPermission);
    };
  }, [onEntryMotionAllowedChange]);

  useEffect(() => {
    if (!motionPreferenceReady || !stageVisibilityReady) return;
    onEntryMotionAllowedChange?.(
      motionAllowed &&
        stageInView &&
        pageVisible &&
        controlAccessible &&
        !userPaused &&
        !mediaFailed,
    );
  }, [
    mediaFailed,
    controlAccessible,
    motionAllowed,
    motionPreferenceReady,
    onEntryMotionAllowedChange,
    pageVisible,
    stageInView,
    stageVisibilityReady,
    userPaused,
  ]);

  useEffect(() => {
    if (!motionPreferenceReady || !stageVisibilityReady) return;
    onHomeBloomEligibilityChange?.(
      variant === "home" &&
        motionAllowed &&
        intersectionObserverAvailable &&
        stageInView &&
        pageVisible &&
        controlAccessible &&
        !userPaused &&
        !mediaFailed &&
        activeVideo === videoRef.current,
    );
  }, [
    activeVideo,
    controlAccessible,
    intersectionObserverAvailable,
    mediaFailed,
    motionAllowed,
    motionPreferenceReady,
    onHomeBloomEligibilityChange,
    pageVisible,
    stageInView,
    stageVisibilityReady,
    userPaused,
    variant,
  ]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // Keep a non-null alias for callbacks created below; some TypeScript
    // versions widen the ref-derived local again across nested callbacks.
    const activeStage = stage as HTMLDivElement;

    const resetParallax = () => {
      activeStage.removeAttribute("data-home-parallax-active");
      activeStage.style.removeProperty(HOME_PARALLAX_MEDIA_OFFSET_PROPERTY);
      activeStage.style.removeProperty(HOME_PARALLAX_MEDIA_SCALE_PROPERTY);
      activeStage.style.removeProperty(HOME_PARALLAX_LIGHT_OFFSET_PROPERTY);
    };
    const eligible =
      variant === "home" &&
      homeParallaxEnabled &&
      !homeBloomActive &&
      motionPreferenceReady &&
      intersectionObserverAvailable &&
      stageVisibilityReady &&
      motionAllowed &&
      stageInView &&
      pageVisible &&
      controlAccessible &&
      !userPaused &&
      !mediaFailed &&
      activeVideo === videoRef.current;

    if (!eligible) {
      resetParallax();
      return;
    }

    if (
      typeof window.matchMedia !== "function" ||
      typeof IntersectionObserver === "undefined" ||
      typeof window.requestAnimationFrame !== "function" ||
      typeof window.cancelAnimationFrame !== "function"
    ) {
      resetParallax();
      return;
    }

    let desktopQuery: MediaQueryList;
    let finePointerQuery: MediaQueryList;
    try {
      desktopQuery = window.matchMedia("(min-width: 1024px)");
      finePointerQuery = window.matchMedia("(pointer: fine)");
    } catch {
      resetParallax();
      return;
    }

    let observer: IntersectionObserver | null = null;
    let motionEligible = false;
    let nearViewport = false;
    let scrollListenerAttached = false;
    let resizeListenerAttached = false;
    let pendingFrame: number | null = null;
    let setupFailed = false;
    let disposed = false;
    const removeMediaListeners: Array<() => void> = [];

    const cancelPendingFrame = () => {
      if (pendingFrame === null) return;
      window.cancelAnimationFrame(pendingFrame);
      pendingFrame = null;
    };

    const clearMediaListeners = () => {
      for (const removeListener of removeMediaListeners.splice(0)) {
        try {
          removeListener();
        } catch {
          // A failed cleanup must not leave the parallax active.
        }
      }
    };

    const stopNearViewportWork = () => {
      nearViewport = false;
      if (scrollListenerAttached) {
        window.removeEventListener("scroll", scheduleUpdate);
        scrollListenerAttached = false;
      }
      if (resizeListenerAttached) {
        window.removeEventListener("resize", scheduleUpdate);
        resizeListenerAttached = false;
      }
      cancelPendingFrame();
      resetParallax();
    };

    const stopMotion = () => {
      motionEligible = false;
      try {
        observer?.disconnect();
      } catch {
        // Keep the backdrop static if observer cleanup fails.
      }
      observer = null;
      stopNearViewportWork();
    };

    const failClosed = () => {
      if (setupFailed) return;
      setupFailed = true;
      stopMotion();
      clearMediaListeners();
    };

    function scheduleUpdate() {
      if (
        !motionEligible ||
        !nearViewport ||
        disposed ||
        pendingFrame !== null
      ) {
        return;
      }

      try {
        pendingFrame = window.requestAnimationFrame(() => {
          pendingFrame = null;
          if (!motionEligible || !nearViewport || disposed) return;

          try {
            const rect = activeStage.getBoundingClientRect();
            const stageHeight = rect.height;
            if (stageHeight <= 0) {
              activeStage.style.setProperty(HOME_PARALLAX_MEDIA_OFFSET_PROPERTY, "0px");
              activeStage.style.setProperty(HOME_PARALLAX_MEDIA_SCALE_PROPERTY, "1");
              activeStage.style.setProperty(HOME_PARALLAX_LIGHT_OFFSET_PROPERTY, "0px");
              return;
            }

            const exitProgress = Math.min(
              1,
              Math.max(0, -rect.top / stageHeight),
            );
            const mediaOffset =
              -HOME_PARALLAX_MEDIA_TRAVEL_PX * exitProgress;
            const lightOffset =
              HOME_PARALLAX_LIGHT_TRAVEL_PX * exitProgress;
            const mediaScale =
              1 +
              (2 * HOME_PARALLAX_MEDIA_TRAVEL_PX * exitProgress) /
                stageHeight;

            activeStage.style.setProperty(
              HOME_PARALLAX_MEDIA_OFFSET_PROPERTY,
              `${mediaOffset}px`,
            );
            activeStage.style.setProperty(
              HOME_PARALLAX_MEDIA_SCALE_PROPERTY,
              `${mediaScale}`,
            );
            activeStage.style.setProperty(
              HOME_PARALLAX_LIGHT_OFFSET_PROPERTY,
              `${lightOffset}px`,
            );
          } catch {
            failClosed();
          }
        });
      } catch {
        failClosed();
      }
    }

    function enterNearViewport() {
      if (nearViewport || !motionEligible || disposed || setupFailed) return;
      nearViewport = true;

      try {
        activeStage.setAttribute("data-home-parallax-active", "true");
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        scrollListenerAttached = true;
        window.addEventListener("resize", scheduleUpdate, { passive: true });
        resizeListenerAttached = true;
        scheduleUpdate();
      } catch {
        failClosed();
      }
    }

    function handleIntersection(entries: IntersectionObserverEntry[]) {
      if (!motionEligible || disposed || setupFailed) return;
      const stageEntry = entries.find((entry) => entry.target === activeStage);
      if (!stageEntry) return;

      if (stageEntry.isIntersecting) {
        enterNearViewport();
      } else {
        stopNearViewportWork();
      }
    }

    function startMotion() {
      if (motionEligible || disposed || setupFailed) return;
      motionEligible = true;

      try {
        observer = new IntersectionObserver(handleIntersection, {
          rootMargin: HOME_PARALLAX_ROOT_MARGIN,
          threshold: 0,
        });
        observer.observe(activeStage);
      } catch {
        failClosed();
      }
    }

    function syncEligibility() {
      if (disposed || setupFailed) return;

      try {
        if (desktopQuery.matches && finePointerQuery.matches) {
          startMotion();
        } else {
          stopMotion();
        }
      } catch {
        failClosed();
      }
    }

    try {
      removeMediaListeners.push(
        subscribeToPreference(desktopQuery, syncEligibility),
      );
      removeMediaListeners.push(
        subscribeToPreference(finePointerQuery, syncEligibility),
      );
      syncEligibility();
    } catch {
      failClosed();
    }

    return () => {
      disposed = true;
      stopMotion();
      clearMediaListeners();
      resetParallax();
    };
  }, [
    activeVideo,
    controlAccessible,
    homeBloomActive,
    homeParallaxEnabled,
    intersectionObserverAvailable,
    mediaFailed,
    motionAllowed,
    motionPreferenceReady,
    pageVisible,
    stageInView,
    stageVisibilityReady,
    userPaused,
    variant,
  ]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSectionControlVisibility = () => {
      if (!requiresSectionControlVisibility) return;

      const rect = stage.getBoundingClientRect();
      const rootFontSize =
        Number.parseFloat(
          window.getComputedStyle(document.documentElement).fontSize,
        ) || 16;
      const controlSize = SECTION_CONTROL_SIZE_REM * rootFontSize;
      const inset = SECTION_CONTROL_INSET_REM * rootFontSize;
      const controlTop = rect.bottom - inset - controlSize;
      const controlRight = rect.right - inset;
      const controlBottom = rect.bottom - inset;
      const controlLeft = controlRight - controlSize;
      const visible =
        rect.width > 0 &&
        rect.height > 0 &&
        controlTop >= HEADER_BOTTOM_PX + inset &&
        controlLeft >= 0 &&
        controlRight <= window.innerWidth &&
        controlBottom <= window.innerHeight;

      setSectionControlVisible(visible);
    };

    if (requiresSectionControlVisibility) {
      updateSectionControlVisibility();
      window.addEventListener("scroll", updateSectionControlVisibility, {
        passive: true,
      });
      window.addEventListener("resize", updateSectionControlVisibility);
    }

    const removeSectionControlListeners = () => {
      if (!requiresSectionControlVisibility) return;
      window.removeEventListener("scroll", updateSectionControlVisibility);
      window.removeEventListener("resize", updateSectionControlVisibility);
    };

    if (typeof IntersectionObserver === "undefined") {
      const updateStageVisibility = () => {
        const rect = stage.getBoundingClientRect();
        const visibleHeight = Math.max(
          0,
          Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0),
        );
        const visibilityRatio = rect.height > 0 ? visibleHeight / rect.height : 0;
        setStageInView(visibilityRatio > 0);
        setStageVisibilityRatio(visibilityRatio);
        setStageVisibilityReady(true);
        updateSectionControlVisibility();
      };

      updateStageVisibility();
      window.addEventListener("scroll", updateStageVisibility, {
        passive: true,
      });
      window.addEventListener("resize", updateStageVisibility);
      return () => {
        window.removeEventListener("scroll", updateStageVisibility);
        window.removeEventListener("resize", updateStageVisibility);
        removeSectionControlListeners();
      };
    }

    const observer = new IntersectionObserver(([entry]) => {
      setStageInView(entry.isIntersecting);
      setStageVisibilityRatio(entry.intersectionRatio);
      setStageVisibilityReady(true);
      updateSectionControlVisibility();
    }, { threshold: [0, 0.01, 0.05, 0.1, 0.25, 0.5, 0.75, 1] });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      removeSectionControlListeners();
    };
  }, [requiresSectionControlVisibility]);

  useEffect(() => {
    if (!defersPoster || posterNear) return;
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setPosterNear(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPosterNear(true);
        observer.disconnect();
      },
      { rootMargin: "1000px 0px" },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [defersPoster, posterNear]);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    updatePlaybackParticipant(
      video,
      playbackEligible,
      stageVisibilityRatio,
    );

    if (!motionAllowed || mediaFailed) {
      pauseVideo(video);
      if (video.hasAttribute("src")) {
        if (resumeTimeRef.current === null) {
          resumeTimeRef.current = video.currentTime;
        }
        video.removeAttribute("src");
        video.load();
        setVideoMetadataReady(false);
        setVideoStarted(false);
      }
      clearFirstFrameTimer();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- vừa dừng/gỡ nguồn thẻ <video>: trạng thái phải khớp phần tử ngay
      setMediaReady(false);
      return;
    }

    if (!stageInView || !pageVisible || !controlAccessible) {
      pauseVideo(video);
      clearFirstFrameTimer();
      return;
    }

    if (activeVideo !== video) {
      pauseVideo(video);
      clearFirstFrameTimer();
      return;
    }

    if (video.getAttribute("src") !== videoSource) {
      video.setAttribute("src", videoSource);
      video.load();
      setVideoMetadataReady(false);
    }

    if (userPaused) {
      pauseVideo(video);
      clearFirstFrameTimer();
      return;
    }

    if (!mediaReady && firstFrameTimerRef.current === null) {
      firstFrameTimerRef.current = window.setTimeout(
        showPosterFallback,
        5000,
      );
    }

    if (resumeTimeRef.current !== null) {
      if (!videoMetadataReady || !Number.isFinite(video.duration)) return;
      const latestSafeTime = Math.max(0, video.duration - 0.05);
      video.currentTime = Math.min(resumeTimeRef.current, latestSafeTime);
      resumeTimeRef.current = null;
    }

    requestVideoPlay(video);
  }, [
    activeVideo,
    clearFirstFrameTimer,
    controlAccessible,
    mediaFailed,
    mediaReady,
    motionAllowed,
    pageVisible,
    pauseVideo,
    playbackEligible,
    requestVideoPlay,
    stageInView,
    stageVisibilityRatio,
    showPosterFallback,
    userPaused,
    videoMetadataReady,
    videoSource,
  ]);

  useEffect(() => {
    const video = videoRef.current;
    return () => {
      playbackAttemptRef.current += 1;
      clearFirstFrameTimer();
      if (video) {
        video.pause();
        removePlaybackParticipant(video);
      }
    };
  }, [clearFirstFrameTimer]);

  const motionActive =
    motionAllowed &&
    stageInView &&
    pageVisible &&
    controlAccessible &&
    !userPaused &&
    !mediaFailed;

  useEffect(() => {
    onMotionActiveChange?.(motionActive);
  }, [motionActive, onMotionActiveChange]);

  const toggleMotion = () => {
    const video = videoRef.current;
    if (userPaused) {
      setUserPaused(false);
      return;
    }

    setUserPaused(true);
    onMotionPause?.();
    if (video) pauseVideo(video);
  };

  return (
    <>
      <div
        ref={stageRef}
        className={`${styles.backdrop} ${variant === "coaching" ? styles.coachingBackdrop : ""}`}
        data-video-visible={videoStarted && !mediaFailed}
        data-home-bloom-active={variant === "home" && homeBloomActive ? "true" : undefined}
        aria-hidden="true"
      >
        <div className={styles.mediaPlane}>
          {showPoster && (
            <object
              className={styles.posterFallback}
              data={posterSource}
              type="image/webp"
              aria-hidden="true"
              tabIndex={-1}
            >
              <object
                className={styles.posterFallbackSecondary}
                data="/images/home-opening-sunshine.jpg"
                type="image/jpeg"
                aria-hidden="true"
                tabIndex={-1}
              >
                <span className={styles.posterFallbackEmpty} aria-hidden="true" />
              </object>
            </object>
          )}
          <video
            ref={attachVideo}
            className={styles.video}
            poster={showPoster ? posterSource : undefined}
            muted
            playsInline
            loop
            preload="none"
            tabIndex={-1}
            onLoadedMetadata={(event) => {
              if (event.currentTarget.getAttribute("src") !== videoSource) return;
              setVideoMetadataReady(true);
            }}
            onLoadedData={(event) => {
              if (event.currentTarget.getAttribute("src") !== videoSource) return;
              markMediaReady();
            }}
            onPlaying={(event) => {
              const video = event.currentTarget;
              if (
                video.getAttribute("src") !== videoSource ||
                video.paused
              ) {
                return;
              }
              if (activePlaybackVideo !== video) {
                pauseVideo(video);
                return;
              }
              markMediaReady();
              setVideoStarted(true);
            }}
            onError={(event) => {
              if (event.currentTarget.getAttribute("src") !== videoSource) {
                return;
              }
              if (event.currentTarget.error?.code === MediaError.MEDIA_ERR_ABORTED) {
                return;
              }
              showPosterFallback();
            }}
          />
        </div>
        <div
          className={`${styles.scrim} ${variant === "coaching" ? styles.coachingScrim : ""}`}
        />
      </div>

      {motionAllowed &&
        !mediaFailed &&
        controlAccessible &&
        (variant !== "coaching" || (stageInView && activeVideo === videoElement)) && (
        <button
          type="button"
          className={`${styles.motionControl} ${variant === "coaching" ? styles.coachingMotionControl : ""} ${variant === "coaching" && controlPlacement === "section-bottom" ? styles.coachingMotionControlBottom : ""}`}
          aria-label={userPaused ? "Bật chuyển động" : "Tạm dừng chuyển động"}
          onClick={toggleMotion}
          onFocus={onMotionPause}
        >
          <span className={styles.motionIconSlot} aria-hidden="true">
            <Pause
              size={18}
              className={`${styles.motionIcon} ${intersectionObserverAvailable ? "" : styles.motionIconStatic} ${userPaused ? styles.motionIconHidden : styles.motionIconVisible}`}
            />
            <Play
              size={18}
              className={`${styles.motionIcon} ${intersectionObserverAvailable ? "" : styles.motionIconStatic} ${userPaused ? styles.motionIconVisible : styles.motionIconHidden}`}
            />
          </span>
        </button>
      )}
    </>
  );
}
