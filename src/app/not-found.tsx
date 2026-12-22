import type { Metadata } from "next";
import Link from "next/link";
import { StatusScreen } from "@/components/ui/StatusScreen";
import { NOT_FOUND_METADATA } from "@/lib/pageTitle";

export const metadata: Metadata = NOT_FOUND_METADATA;

const LINKS = [
  { href: "/programs", label: "Chương trình" },
  { href: "/courses", label: "Khóa học" },
  { href: "/coaching", label: "Coaching 1:1" },
  { href: "/gallery", label: "Thư viện ảnh" },
];

export default function NotFound() {
  return (
    <StatusScreen>
      <h1 className="text-2xl font-bold leading-tight text-blue sm:text-3xl">Không tìm thấy trang này</h1>
      <p className="mx-auto mt-4 max-w-md text-balance text-base leading-7 text-blue/75">
        Đường dẫn có thể đã thay đổi hoặc không còn nữa. Bạn có thể quay về trang chủ hoặc xem các nội dung bên dưới.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-blue px-6 py-3 text-base font-semibold text-white hover:bg-blue/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Về trang chủ
        </Link>
      </div>
      <nav aria-label="Gợi ý" className="mt-6 flex flex-wrap justify-center gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-11 items-center rounded-full border border-blue/20 px-4 py-2 text-sm font-semibold text-blue hover:bg-blue/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </StatusScreen>
  );
}
