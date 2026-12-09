import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false, follow: true },
};

const LINKS = [
  { href: "/programs", label: "Chương trình" },
  { href: "/courses", label: "Khóa học" },
  { href: "/coaching", label: "Coaching 1:1" },
];

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-white px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-blue/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue/70">Sunshine Center</p>
        <h1 className="mt-3 text-2xl font-bold leading-tight text-blue sm:text-3xl">Không tìm thấy trang này</h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-blue/75">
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
              className="inline-flex min-h-10 items-center rounded-full border border-blue/20 px-4 py-2 text-sm font-semibold text-blue hover:bg-blue/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
