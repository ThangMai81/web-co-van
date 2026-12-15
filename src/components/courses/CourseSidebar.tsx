import Link from "next/link";
import { Phone, Send } from "lucide-react";
import type { CourseDetail } from "@/types/course";
import { contactHref, courseAskAbout } from "@/lib/contactHref";
import { formatPhone, telDigits, telHref } from "@/lib/phone";

const DEFAULT_PHONE = "0935 626 186";

export default function CourseSidebar({
  detail,
  contactPhone,
  contactName,
  courseTitle,
}: {
  detail: CourseDetail | null;
  courseTitle?: string;
  contactPhone?: string;
  contactName?: string;
}) {
  if (!detail) return null;

  const raw = contactPhone?.trim() || DEFAULT_PHONE;
  const tel = telDigits(raw);
  const phone = formatPhone(raw);
  // Phần đầu trang đã có chip cố vấn ngay phía trên; chỉ nhắc "Người tư vấn" khi đó là người khác.
  const advisor = contactName?.trim();
  const sameAsInstructor =
    !!advisor && advisor.toLocaleLowerCase("vi") === detail.instructor?.name?.trim().toLocaleLowerCase("vi");

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={telHref(tel)}
          className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-yellow px-7 py-3 font-bold text-blue shadow-lg shadow-yellow/20 transition hover:-translate-y-0.5 hover:brightness-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue motion-reduce:transform-none"
        >
          <Phone size={18} aria-hidden="true" className="transition-transform duration-300 group-hover:-rotate-12" />
          <span>
            Gọi đăng ký: <span className="whitespace-nowrap">{phone}</span>
          </span>
        </a>
        <Link
          href={contactHref({ askAbout: courseAskAbout(courseTitle) })}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-yellow hover:text-yellow focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-yellow"
        >
          <Send size={15} aria-hidden="true" />
          Để lại thông tin, chúng tôi gọi lại
        </Link>
      </div>
      {advisor && !sameAsInstructor && (
        <p className="mt-3 text-xs font-medium text-white/55">
          Người tư vấn: {advisor}
        </p>
      )}
    </div>
  );
}
