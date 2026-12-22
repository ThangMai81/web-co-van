import type { ReactNode } from "react";
import Image from "next/image";
import { Phone } from "lucide-react";
import { formatPhone, telHref } from "@/lib/phone";

const HOTLINE = "0935626186";

/** Khung chung cho trang 404 và trang chưa tải được: logo ở trên, số gọi ở dưới để khách luôn liên hệ được. */
export function StatusScreen({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-svh items-center justify-center bg-cream px-4 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-blue/10 bg-white p-6 text-center shadow-sm sm:p-10">
        <p className="mb-6 flex items-center justify-center gap-2.5 font-display text-base font-bold text-blue">
          <Image src="/images/Sunshine_brand_without_slogan.png" alt="" width={34} height={33} />
          SUNSHINE CENTER
        </p>
        {children}
        <p className="mt-7 border-t border-blue/10 pt-5 text-sm text-blue/75">
          Cần hỗ trợ ngay?{" "}
          <a
            href={telHref(HOTLINE)}
            className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap px-1 font-bold text-blue underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <Phone size={15} aria-hidden="true" />
            Gọi {formatPhone(HOTLINE)}
          </a>
        </p>
      </section>
    </main>
  );
}
