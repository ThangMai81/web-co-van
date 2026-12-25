"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, TreePine, X } from "lucide-react";
import { holidayFlag, type Holiday } from "@/lib/holiday";
import { loadUserJourney, type UserJourney } from "@/lib/holidayJourney";
import { useStoredUser } from "@/lib/useStoredUser";
import { vietnamYear } from "@/lib/vietnamYear";
import { JOURNEY_PATH, JOURNEY_YEAR } from "@/lib/yearJourney";
import { JourneyDialog } from "./JourneyDialog";
import "./holiday.css";

/** Trang đang làm dở việc đăng nhập: không chen popup vào. */
const AUTH_PATHS = ["/sign-in", "/forgot-password", "/reset-password"];
/** Trang chi tiết có nút đăng ký ở cuối màn hình đầu: trên điện thoại lời chúc che mất nút đó. */
const DETAIL_PATH = /^\/(courses|programs|coaching)\/[^/]+/;
/** Khách đã cuộn quá mức này là đang đọc trang: điện thoại thu lời chúc thành nút tròn. */
const COLLAPSE_SCROLL_Y = 120;
/** Màn thấp (điện thoại nhỏ, đang hiện thanh địa chỉ, hoặc xoay ngang): lời chúc che tiêu đề và nút ở màn hình đầu. */
const SHORT_SCREEN_QUERY = "(max-width: 767px) and (max-height: 700px), (max-height: 480px)";
const subscribeShortScreen = (onChange: () => void) => {
  const query = window.matchMedia(SHORT_SCREEN_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isShortScreen = () => window.matchMedia(SHORT_SCREEN_QUERY).matches;
const JOURNEY_DELAY_MS = 900;
const PARTICLES = Array.from({ length: 22 }, (_, i) => i);

export function HolidayLayer({ holiday }: { holiday: Holiday }) {
  const user = useStoredUser();
  const pathname = usePathname();
  const onAuthPage = AUTH_PATHS.some((path) => pathname.startsWith(path));
  const onJourneyPage = pathname === JOURNEY_PATH;
  // Component chỉ chạy ở trình duyệt (ssr: false) nên đọc localStorage ngay lúc khởi tạo được.
  const [greetingOpen, setGreetingOpen] = useState(() => !holidayFlag(holiday, "loi-chuc").read());
  const [particlesOn, setParticlesOn] = useState(() => !holidayFlag(holiday, "tat-hieu-ung").read());
  // Chỉ có tác dụng trên điện thoại (holiday.css); máy tính luôn hiện đủ lời chúc.
  const [scrolled, setScrolled] = useState(false);
  const [expandedPath, setExpandedPath] = useState<string | null>(null);
  const shortScreen = useSyncExternalStore(subscribeShortScreen, isShortScreen, () => false);
  const greetingCompact = expandedPath !== pathname && (scrolled || shortScreen || DETAIL_PATH.test(pathname));
  const greetingCloseRef = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState<{ userId: string; journey: UserJourney } | null>(null);

  useEffect(() => {
    // Đang ở trang Hành trình thì không chen popup cùng nội dung.
    if (!user || onAuthPage || onJourneyPage) return;
    // Theo từng tài khoản: hai người dùng chung máy thì mỗi người vẫn được xem một lần.
    const seen = holidayFlag(holiday, `hanh-trinh:${user.id}`);
    if (seen.read()) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const journey = await loadUserJourney(user, holiday.year).catch(() => null);
      if (cancelled || !journey?.moments.length) return;
      seen.write();
      setShown({ userId: user.id, journey });
    }, JOURNEY_DELAY_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [holiday, onAuthPage, onJourneyPage, user]);

  useEffect(() => {
    if (!greetingOpen) return;
    let openedAt = window.scrollY;
    const onScroll = () => {
      // Tính quãng cuộn từ lúc mở, để khách mở lại ở giữa trang thì lời chúc không thu ngay.
      if (Math.abs(window.scrollY - openedAt) < COLLAPSE_SCROLL_Y) return;
      openedAt = window.scrollY;
      setScrolled(true);
      setExpandedPath(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [greetingOpen, expandedPath]);

  const closeJourney = useCallback(() => setShown(null), []);

  const christmas = holiday.kind === "giang-sinh";
  const Icon = christmas ? TreePine : Sparkles;
  const newYear = holiday.year + 1;
  const greeting = christmas
    ? "Giáng sinh an lành"
    : Number(vietnamYear()) >= newYear
      ? `Chúc mừng năm mới ${newYear}`
      : `Tạm biệt ${holiday.year}, chào ${newYear}`;

  return (
    <>
      {/* Trang Hành trình có chuyển động riêng, và trên điện thoại lời chúc che nút chuyển thẻ. */}
      {particlesOn && !onJourneyPage && (
        <div className="holiday-particles" aria-hidden="true">
          {PARTICLES.map((i) => (
            <span
              key={i}
              style={
                {
                  // Rải đều nhưng không thẳng hàng; số cố định để không đổi chỗ mỗi lần render.
                  left: `${(i * 37 + 5) % 100}%`,
                  "--size": `${5 + ((i * 7) % 6)}px`,
                  "--drift": `${((i * 29) % 90) - 45}px`,
                  animationDuration: `${15 + ((i * 5) % 12)}s`,
                  animationDelay: `${-((i * 11) % 27)}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {greetingOpen && !onAuthPage && !onJourneyPage && (
        <aside className="holiday-greeting" data-compact={greetingCompact} aria-label="Lời chúc mùa lễ">
          <button
            type="button"
            aria-label={`Mở lời chúc: ${greeting}`}
            className="holiday-greeting__open"
            onClick={() => {
              setExpandedPath(pathname);
              // Nút này ẩn đi sau khi mở nên chuyển focus sang nút đóng.
              window.requestAnimationFrame(() => greetingCloseRef.current?.focus({ preventScroll: true }));
            }}
          >
            <Icon size={20} aria-hidden="true" />
          </button>
          <span className="holiday-greeting__icon" aria-hidden="true">
            <Icon size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold leading-snug text-white">{greeting}</p>
            <p className="text-xs leading-snug text-white/80">
              {christmas ? "Chúc bạn một mùa lễ ấm áp bên người thương." : "Cảm ơn bạn đã đồng hành. Chúc năm mới bình an."}
            </p>
            {holiday.year === JOURNEY_YEAR && (
              <Link href={JOURNEY_PATH} prefetch={false} className="holiday-greeting__toggle holiday-greeting__journey">
                Nhìn lại năm {JOURNEY_YEAR}
              </Link>
            )}
            {particlesOn && (
              <button
                type="button"
                className="holiday-greeting__toggle"
                onClick={() => {
                  holidayFlag(holiday, "tat-hieu-ung").write();
                  setParticlesOn(false);
                }}
              >
                {christmas ? "Tắt tuyết rơi" : "Tắt hiệu ứng"}
              </button>
            )}
          </div>
          <button
            ref={greetingCloseRef}
            type="button"
            aria-label="Đóng lời chúc"
            className="holiday-greeting__close"
            onClick={() => {
              holidayFlag(holiday, "loi-chuc").write();
              setGreetingOpen(false);
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </aside>
      )}

      {/* Đăng xuất hoặc phiên hết hạn trong lúc popup đang mở thì popup tự đóng. */}
      {shown && user?.id === shown.userId && (
        <JourneyDialog holiday={holiday} name={user.name} journey={shown.journey} onClose={closeJourney} />
      )}
    </>
  );
}
