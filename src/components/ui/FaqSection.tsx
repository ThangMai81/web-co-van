"use client";

import Link from "next/link";
import { useState } from "react";
import { Reveal } from "@/components/animation/Reveal";

export type FaqItem = { q: string; a: string; link?: { href: string; label: string } };

/** Mục "Câu hỏi thường gặp" dạng mở/đóng, dùng chung cho trang Chương trình và Khóa học. */
export function FaqSection({ idPrefix, title, items }: { idPrefix: string; title: string; items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby={`${idPrefix}-heading`}
      className="scroll-mt-24 bg-white px-6 py-16 md:py-20"
    >
      <div className="mx-auto max-w-[var(--page-w)]">
        <Reveal direction="up">
          <div className="mb-10 text-center">
            <div className="mb-3 flex items-center justify-center gap-3 font-mono text-xs font-bold uppercase tracking-widest text-[#8a6300]">
              <span className="block h-px w-6 bg-yellow" />
              Câu hỏi thường gặp
              <span className="block h-px w-6 bg-yellow" />
            </div>
            <h2
              id={`${idPrefix}-heading`}
              className="font-display text-3xl font-bold text-blue md:text-4xl"
            >
              {title}
            </h2>
          </div>
        </Reveal>

        <div className="mx-auto max-w-3xl space-y-3">
          {items.map((faq, i) => {
            const isOpen = openIndex === i;
            const headingId = `${idPrefix}-q-${i}`;
            const panelId = `${idPrefix}-a-${i}`;
            return (
              <Reveal key={faq.q} direction="up" delay={i * 60}>
                <div
                  className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-yellow/60 shadow-lg shadow-blue/10"
                      : "border-blue/10 hover:border-blue/25"
                  }`}
                >
                  {/* h3 (preflight đưa cỡ/đậm chữ về inherit nên giao diện không đổi): nhảy qua từng câu hỏi bằng phím heading. */}
                  <h3>
                    <button
                      id={headingId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-bold text-blue focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-inset"
                    >
                      <span>{faq.q}</span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                          isOpen ? "rotate-45 bg-yellow text-blue" : "bg-blue/5 text-yellow"
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={headingId}
                    // Đang đóng thì ẩn khỏi máy đọc màn hình (khung 0fr vẫn nằm trong cây truy cập).
                    aria-hidden={!isOpen}
                    className="grid transition-[grid-template-rows] duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-sm leading-relaxed text-blue/70 md:text-base">
                        {faq.a}
                        {faq.link && (
                          <>
                            {" "}
                            <Link
                              href={faq.link.href}
                              // Câu đang đóng: không cho phím Tab dừng ở link không nhìn thấy.
                              tabIndex={isOpen ? undefined : -1}
                              className="inline-block py-1 font-bold text-blue underline decoration-yellow decoration-2 underline-offset-4 hover:decoration-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                            >
                              {faq.link.label}&nbsp;→
                            </Link>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
