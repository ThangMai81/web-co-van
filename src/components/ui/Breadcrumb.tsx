import Link from "next/link";
import { BackButton } from "@/components/navigation/BackButton";

type Crumb = { label: string; href?: string };

export function Breadcrumb({
  items,
  variant = "default",
  className = "",
}: {
  items: Crumb[];
  variant?: "default" | "light"; // "light" dùng khi đặt trên nền tối (vd ảnh hero)
  className?: string;
}) {
  const isLight = variant === "light";

  return (
    <div className={`mb-8 flex w-full items-center justify-between gap-2 rounded-full border py-1.5 pl-4 pr-1.5 sm:gap-3 sm:px-3 sm:py-2 ${
      isLight ? "border-white/25 bg-blue/35" : "border-blue/10 bg-blue/5"
    } ${className}`}>
      <nav aria-label="Vị trí trang" className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden text-xs sm:flex-wrap sm:gap-2 sm:text-sm">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        // Màn hẹp (<640px) chỉ giữ cấp cha gần nhất + trang hiện tại, để tên trang không bị cắt còn "L…".
        const hideOnNarrow = i < items.length - 2;
        return (
          <span
            key={item.label}
            className={`${hideOnNarrow ? "hidden sm:flex" : "flex"} items-center gap-1.5 sm:gap-2 ${isLast ? "min-w-0" : "shrink-0"}`}
          >
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className={`inline-flex min-h-11 items-center rounded-full font-medium transition-colors hover:text-yellow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 ${
                  isLight
                    ? "text-white/70 focus-visible:ring-yellow focus-visible:ring-offset-blue"
                    : "text-blue/70 focus-visible:ring-blue focus-visible:ring-offset-white"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={
                  isLast
                    ? `block truncate rounded-full px-3 py-1.5 font-bold ${isLight ? "bg-yellow text-blue" : "bg-yellow text-blue"}`
                    : `font-medium ${isLight ? "text-white/70" : "text-blue/70"}`
                }
              >
                {item.label}
              </span>
            )}
            {!isLast && (
              // Dấu "/" chỉ để nhìn: ẩn với trình đọc màn hình (khỏi đọc "gạch chéo" giữa các cấp).
              <span aria-hidden="true" className={isLight ? "text-white/30" : "text-blue/30"}>
                /
              </span>
            )}
          </span>
        );
      })}
      </nav>
      <BackButton
        variant={isLight ? "light" : "default"}
        fallbackHref={[...items].slice(0, -1).reverse().find((item) => item.href)?.href ?? "/"}
      />
    </div>
  );
}
