"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu as MenuIcon, X as CloseIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { clearSession, hydrateSession } from "@/lib/auth";
import { useStoredUser } from "@/lib/useStoredUser";
import { signInHref } from "@/lib/signInHref";

const NAV_LINKS = [
  { href: "/programs", label: "CHƯƠNG TRÌNH" },
  { href: "/coaching", label: "DỊCH VỤ COACHING 1:1" },
  { href: "/courses", label: "KHÓA HỌC" },
  // { href: "/library", label: "THƯ VIỆN" },
  { href: "/mission", label: "SỨ MỆNH" },
];

/** Chỉ trong menu điện thoại (máy tính có ở chân trang): hai trang có nhiều ảnh và chuyện thật nhất. */
const MORE_LINKS = [
  { href: "/gallery", label: "Thư viện ảnh" },
  { href: "/stories", label: "Câu chuyện" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Server luôn render "chưa đăng nhập"; client đổi sang user trong localStorage ngay sau hydrate
  // và tự cập nhật khi đăng nhập/đăng xuất (sự kiện authchange) hoặc đổi ở tab khác (storage).
  const user = useStoredUser();
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        if (window.matchMedia("(max-width: 1023px)").matches) {
          menuTriggerRef.current?.focus();
        }
      });
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Xác nhận lại với backend qua cookie -> tự động đăng nhập / đăng xuất đúng trạng thái thật
    // (hydrateSession ghi localStorage + phát authchange, useStoredUser tự nhận).
    void hydrateSession();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;
      const panel = menuPanelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");
      if (focusable.length === 0) {
        event.preventDefault();
        menuCloseRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    const closeAtDesktop = () => {
      if (desktopQuery.matches) closeMenu(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktopQuery.addEventListener("change", closeAtDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", closeAtDesktop);
    };
  }, [closeMenu, menuOpen]);

  async function handleLogout() {
    await clearSession();
    closeMenu(false);
    router.push("/");
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 bg-white backdrop-blur-sm transition-shadow ${
          scrolled ? "shadow-[0_2px_20px_rgba(20,40,80,0.08)]" : ""
        }`}
      >
        <div className="mx-auto flex max-w-[var(--page-w)] items-center justify-between px-6 py-4 max-md:py-[16px] max-[359px]:px-4">
          <Link href="/" aria-label="Sunshine Center — Trang chủ" className="flex items-center gap-3 max-[359px]:gap-2">
            <Image
              src="/images/Sunshine_brand_without_slogan.png"
              alt="Sunshine Center"
              width={42}
              height={40}
              loading="eager"
            />
            <div className="leading-tight">
              {/* Chặn theo bề rộng màn hình: khách đặt cỡ chữ máy to thì tên không đè lên nút menu. */}
              <div className="whitespace-nowrap font-display text-[length:min(var(--text-lg),5.4vw)]/[var(--text-lg--line-height)] font-bold text-blue-900 max-[359px]:text-[length:min(var(--text-base),5.4vw)]/[var(--text-base--line-height)]">
                SUNSHINE CENTER
              </div>
              <div lang="en" className="font-mono text-[10px] uppercase tracking-widest text-yellow-400 text-center">
                Values Create Brand
              </div>
            </div>
          </Link>

          <nav aria-label="Điều hướng trang" className="hidden items-center gap-10 text-sm font-medium text-ink lg:flex">
            {NAV_LINKS.map((link) =>
              (() => {
                const isActive =
                  pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-1 transition-colors hover:text-yellow after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:bg-yellow after:transition-all after:duration-300 hover:after:w-full ${isActive ? "text-blue after:w-full" : "after:w-0"}`}
                  >
                    {link.label}
                  </Link>
                );
              })(),
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-full bg-sage/15 py-1.5 pl-1.5 pr-4">
                  {user.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt={user.name}
                      width={28}
                      height={28}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sun font-mono text-xs font-bold text-ink">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-ink">
                    {user.name}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="rounded-full border border-crimson/40 px-4 py-2 font-mono text-xs uppercase tracking-wider text-crimson transition-colors hover:bg-crimson/10"
                >
                  Đăng xuất
                </button>
              </div>
            ) : (
              <Link
                href={signInHref(pathname)}
                className="rounded-full bg-[#fece01] px-5 py-2 font-mono text-xs uppercase tracking-wider text-black transition-colors hover:brightness-90"
              >
                Đăng nhập
              </Link>
            )}
          </nav>

          <button
            aria-label="Mở menu"
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            ref={menuTriggerRef}
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-blue/5 lg:hidden"
          >
            <MenuIcon size={24} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className={`fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto overscroll-contain bg-black/30 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          ref={menuPanelRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Điều hướng chính"
          className={`flex self-start w-[min(22rem,calc(100vw_-_2rem))] max-h-[calc(100dvh_-_2rem_-_env(safe-area-inset-top)_-_env(safe-area-inset-bottom))] flex-col gap-2 overflow-y-auto overscroll-contain rounded-2xl border border-blue/10 bg-white p-4 text-blue shadow-xl shadow-black/15 transition-transform duration-200 motion-reduce:transition-none ${
            menuOpen ? "translate-y-0" : "-translate-y-3"
          }`}
        >
          <button
            ref={menuCloseRef}
            type="button"
            aria-label="Đóng menu"
            onClick={() => closeMenu()}
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-ink transition-colors hover:bg-blue/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
          >
            <CloseIcon size={22} strokeWidth={2} aria-hidden="true" />
          </button>

          {user && (
            <div className="flex items-center gap-3 border-b border-blue/10 px-3 pb-3">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.name}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sun font-mono text-xs font-bold text-ink">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-medium text-ink">{user.name}</span>
            </div>
          )}

          <nav aria-label="Điều hướng trang" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) =>
              (() => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    // Menu đóng chỉ trong suốt chứ vẫn phủ màn hình, nên Next tưởng khách đang thấy và tải trước mọi trang
                    // ngay lúc vào web (~240 KB trên điện thoại). Chờ khách mở menu mới tải.
                    prefetch={menuOpen}
                    onClick={() => closeMenu(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-12 w-full items-center rounded-xl border px-3 py-2 text-left font-display text-lg font-semibold leading-snug transition-colors hover:border-yellow hover:text-blue ${isActive ? "border-yellow bg-yellow text-blue" : "border-blue/10 bg-white text-ink"}`}
                  >
                    {link.label}
                  </Link>
                );
              })(),
            )}
            <div className="grid grid-cols-2 gap-2">
              {MORE_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={menuOpen ? null : false}
                    onClick={() => closeMenu(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-center rounded-xl border px-2 py-2 text-center text-sm font-semibold transition-colors hover:border-yellow hover:text-blue ${isActive ? "border-yellow bg-yellow text-blue" : "border-blue/10 bg-blue/5 text-ink"}`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mt-1 border-t border-blue/10 pt-3">
            {user ? (
              <button
                onClick={handleLogout}
                className="min-h-12 w-full rounded-xl border border-crimson/40 px-3 py-2 text-left font-mono text-xs uppercase tracking-wider text-crimson"
              >
                Đăng xuất
              </button>
            ) : (
              <Link
                href={signInHref(pathname)}
                prefetch={menuOpen ? null : false}
                onClick={() => closeMenu(false)}
                className="flex min-h-12 w-full items-center rounded-xl border border-sun/40 bg-sun px-3 py-2 text-left font-display text-lg font-semibold text-ink"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
