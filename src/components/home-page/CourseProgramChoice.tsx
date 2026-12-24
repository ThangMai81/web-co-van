"use client";

import { phoneDensityCap } from "@/lib/imageSizes";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowRight } from "@/lib/icons";
import styles from "./CourseProgramChoice.module.css";

const CHOICES = [
  {
    href: "/courses",
    kicker: "01 · Học có lộ trình",
    title: "Khóa học",
    desc: "Học có hệ thống cùng giảng viên — phù hợp khi bạn muốn đi sâu vào một chủ đề, với lộ trình rõ ràng và bài giảng được thiết kế bài bản cho bạn hoặc con.",
    cta: "Xem khóa học",
    // Cô Yến giảng "Bánh xe cuộc đời" (cắt từ poster khóa học đã duyệt). Ảnh cũ là đoàn
    // Kinabalu ở sân bay, không phải khóa học.
    image: "/images/home/khoa-hoc-co-yen-giang-bai-panel.jpg",
    alt: "Coach Yến Lê giảng bài Bánh xe cuộc đời trong khóa học tại Sunshine Center",
    imagePosition: "62% 30%",
  },
  {
    href: "/programs",
    kicker: "02 · Trải nghiệm cùng cộng đồng",
    title: "Chương trình",
    desc: "Trại hè, leo núi, workshop và những buổi off chữa lành — mỗi chương trình là một hành trình để kết nối sâu với bản thân và những người xung quanh.",
    cta: "Xem chương trình",
    image: "/images/home-yen-poster.jpg",
    alt: "Hành trình leo núi cùng Sunshine Center",
    imagePosition: "50% 50%",
  },
];

export function CourseProgramChoice() {
  const sectionRef = useRef<HTMLElement>(null);
  // Không giữ trạng thái ẩn trong React: HTML từ server luôn hiện đủ. Effect chỉ "lên dây" hiệu ứng
  // (data-choice="armed", xem CSS) khi khối còn nằm dưới màn hình, rồi đặt "shown" khi cuộn tới.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduced = true;
    }
    if (reduced || typeof IntersectionObserver === "undefined") return;
    // Đã nằm trong màn hình lúc tải (vd. mở thẳng #chon-khoa-hoc-hay-chuong-trinh): giữ nguyên, tránh chớp ẩn-hiện.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.choice = "armed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.choice = "shown";
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.choice;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chon-khoa-hoc-hay-chuong-trinh"
      aria-labelledby="course-program-choice-heading"
      className="scroll-mt-24 bg-[#fffaf2] px-6 py-14 md:py-24"
    >
      <div className="mx-auto max-w-[var(--page-w)]">
        <div className={`${styles.headingRise} flex flex-col gap-4 md:flex-row md:items-end md:justify-between`}>
          <div>
            <div className="mb-4 flex items-center gap-3 font-mono text-sm font-bold uppercase tracking-[0.2em] text-blue/70">
              <span className="block h-px w-8 bg-yellow" />
              Bắt đầu từ đâu?
            </div>
            <h2
              id="course-program-choice-heading"
              className="font-display text-3xl font-bold leading-tight text-blue md:text-5xl"
            >
              Khóa học hay Chương trình?
            </h2>
          </div>
          <p className="max-w-[42ch] text-base leading-relaxed text-blue/70 md:text-right">
            Mỗi hành trình là khác nhau. Học sâu theo khóa, hoặc trải nghiệm
            cùng cộng đồng qua chương trình.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-6">
          {CHOICES.map((choice, i) => (
            <Link
              key={choice.href}
              href={choice.href}
              className={`${styles.panel} group flex min-h-[24rem] flex-col justify-end rounded-3xl bg-blue pt-40 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-yellow focus-visible:ring-offset-4 focus-visible:ring-offset-[#fffaf2] md:min-h-[32rem] md:pt-0`}
              style={{ "--d": `${i * 180}ms` } as CSSProperties}
            >
              {/* Điện thoại: ảnh nằm trên, chữ nằm trên nền xanh bên dưới (thẻ hẹp, chữ phủ kín ảnh nên đè lên mặt người). */}
              <span className="absolute inset-x-0 top-0 -z-10 h-52 overflow-hidden md:h-full">
                <Image
                  src={choice.image}
                  alt={choice.alt}
                  fill
                  sizes={phoneDensityCap(89, "(min-width: 1440px) 638px, (min-width: 768px) 48vw, calc(100vw - 3rem)")}
                  className={`${styles.panelImage} object-cover`}
                  style={{ objectPosition: choice.imagePosition }}
                />
              </span>
              <span className={styles.overlay} aria-hidden="true" />

              <div className={`${styles.content} relative z-10 p-7 md:p-10`}>
                <div className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-yellow">
                  {choice.kicker}
                </div>
                <h3 className="font-display text-4xl font-bold text-white md:text-5xl">
                  {choice.title}
                </h3>
                <span className={`${styles.rule} mt-4`} aria-hidden="true" />
                <p className={`${styles.desc} mt-4 max-w-[46ch] text-base leading-relaxed text-white/85`}>
                  {choice.desc}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-yellow px-6 py-3 text-sm font-bold text-blue">
                  {choice.cta}
                  <ArrowRight size={16} className={styles.arrow} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
