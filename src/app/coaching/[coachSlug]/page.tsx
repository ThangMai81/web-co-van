import type { Metadata } from "next";
import Image from "next/image";
import { phoneDensityCap } from "@/lib/imageSizes";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, type CSSProperties } from "react";
import { SiteHeader } from "@/components/navigation/SiteHeader";
import { SiteFooter } from "@/components/home-page/SiteFooter";
import { InquiryForm } from "@/components/home-page/InquiryForm";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { CoachingJourney } from "@/components/coaching/CoachingJourney";
import { StoryQuoteTrace } from "@/components/coaching/StoryQuoteTrace";
import { getCoach, getCoaches } from "@/data/coaches";
import { CoachDetailMotion } from "@/components/coaching/CoachDetailMotion";
import m from "@/components/coaching/CoachDetailMotion.module.css";
import { Clock3, MapPin, UsersRound } from "lucide-react";
import { metaDescription } from "@/lib/metaText";
import { telHref } from "@/lib/phone";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/breadcrumbSchema";
import { siteUrl } from "@/lib/siteUrl";
import { OPEN_GRAPH_BASE } from "@/lib/openGraphBase";
import { shareImageMeta } from "@/lib/shareImage";
import { NOT_FOUND_METADATA } from "@/lib/pageTitle";

const SESSION_BASICS = [
  { icon: UsersRound, title: "Riêng tư, 1 đối 1", desc: "Chỉ có bạn và người đồng hành trong suốt phiên." },
  { icon: Clock3, title: "60–90 phút mỗi phiên", desc: "Độ dài được thống nhất trước theo chủ đề của bạn." },
  { icon: MapPin, title: "Trực tiếp hoặc trực tuyến", desc: "Gặp tại Đà Nẵng hoặc gọi video trực tuyến." },
];

/** "Lê Thị Kim Yến" → "cô Yến" khi chính lời giới thiệu gọi như vậy ("Cô Yến cùng bạn…"); nếu không thì chỉ lấy tên. */
function coachShortName(name: string, bio: string) {
  const given = name.trim().split(/\s+/).at(-1) ?? name;
  const honorific = ["cô", "thầy"].find((word) => bio.toLowerCase().includes(`${word} ${given.toLowerCase()}`));
  return honorific ? `${honorific} ${given}` : given;
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

// Dựng ở lượt xem đầu (selfWarmup gọi sẵn sau khi khởi động) rồi dùng lại, làm mới sau 5 phút. Để mảng rỗng: back-end lỗi
// lúc build không làm hỏng build.
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ coachSlug: string }>;
}): Promise<Metadata> {
  const { coachSlug } = await params;
  const coach = await getCoach(coachSlug);
  if (!coach) return NOT_FOUND_METADATA;
  const title = `${coach.name} — Coaching 1:1`;
  const description = metaDescription(coach.bio);
  const image = shareImageMeta(coach.image, `Ảnh chân dung coach ${coach.name}`);
  return { title, description, alternates: { canonical: `/coaching/${coachSlug}` }, openGraph: { ...OPEN_GRAPH_BASE, url: `/coaching/${coachSlug}`, title, description, ...(image ? { images: [image] } : {}) } };
}

export default async function CoachProfilePage({
  params,
}: {
  params: Promise<{ coachSlug: string }>;
}) {
  const { coachSlug } = await params;
  const coach = await getCoach(coachSlug);
  if (!coach) notFound();
  const shortName = coachShortName(coach.name, coach.bio);
  // "Trao đổi khi đặt lịch" không phải con số: đừng mời khách "Xem phí" rồi không có phí để xem.
  const hasListedFee = /\d/.test(coach.sessionFee ?? "");
  // Chỉ mời "Xem các coach khác" khi thật sự có người khác; nếu không, khách bấm vào lại gặp đúng coach này.
  const hasOtherCoaches = (await getCoaches()).some((other) => other.slug !== coachSlug);
  const hasKineticCoachName = coachSlug === "le-thi-kim-yen";

  return (
    <div className="min-h-screen bg-white">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Coaching 1:1", path: "/coaching" },
          { name: coach.name, path: `/coaching/${coachSlug}` },
        ])}
      />
      {!coach.isDemo && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: coach.name,
            jobTitle: coach.title,
            description: coach.bio,
            url: `${siteUrl()}/coaching/${coachSlug}`,
            ...(coach.image ? { image: `${siteUrl()}${encodeURI(coach.image)}` } : {}),
            worksFor: { "@id": `${siteUrl()}/#organization` },
          }}
        />
      )}
      <SiteHeader />
      <main>
        <CoachDetailMotion />
        <section className="relative overflow-clip bg-blue pb-24 pt-[88px] text-white">
          <div className="pointer-events-none absolute -right-28 -top-24 h-96 w-96 rounded-full bg-yellow/20 blur-3xl" />
          <div className="relative mx-auto max-w-[var(--page-w)] px-6">
            <Breadcrumb
              variant="light"
              items={[
                { label: "Trang chủ", href: "/" },
                { label: "Coaching 1:1", href: "/coaching" },
                { label: coach.name },
              ]}
            />
            <div className="mx-auto grid w-full max-w-[var(--page-w)] items-center gap-12 px-6 lg:grid-cols-[0.85fr_1.15fr]">
              <div className={m.portraitWrap}>
              <span aria-hidden="true" className={m.ring} />
              {coach.image ? (
                <div className={`${m.portrait} relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-[48%_48%_1.5rem_1.5rem] border-4 border-yellow/70 shadow-2xl shadow-black/20`}>
                  <Image
                    src={coach.image}
                    alt={coach.isDemo ? `Ảnh minh họa hồ sơ demo của ${coach.name}` : coach.name}
                    fill
                    preload
                    // Khung max-w-md (28rem): ~403px từ 768px (font gốc 90%), tối đa 448px trên điện thoại.
                    sizes={phoneDensityCap(88, "(min-width: 768px) 404px, min(448px, 100vw)")}
                    className={`${m.portraitImg} object-cover`}
                  />
                </div>
              ) : (
                <div
                  className={`${m.portrait} mx-auto flex aspect-[4/5] w-full max-w-md items-center justify-center overflow-hidden rounded-[48%_48%_1.5rem_1.5rem] border-4 border-yellow/70 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,.8),transparent_40%),linear-gradient(145deg,var(--coach-accent),#172d55)] shadow-2xl shadow-black/20`}
                  style={{ "--coach-accent": coach.accent } as CSSProperties}
                >
                  <span className="font-display text-8xl font-bold text-white drop-shadow-lg">
                    {coach.initials}
                  </span>
                </div>
              )}
              </div>
              <div>
                <p
                  className={`${m.heroRise} mb-4 font-mono text-sm font-bold uppercase tracking-[0.2em] text-yellow`}
                  style={delay(350)}
                >
                  {coach.title}
                </p>
                <h1
                  className="font-display text-5xl font-bold leading-tight text-white md:text-7xl"
                  data-coach-name-kinetic={hasKineticCoachName ? "true" : undefined}
                >
                  {hasKineticCoachName
                    ? coach.name.split(" ").map((word, index) => (
                        <Fragment key={`${index}-${word}`}>
                          {index > 0 ? " " : null}
                          <span className="coach-profile-name-kinetic__word">{word}</span>
                        </Fragment>
                      ))
                    : coach.name}
                </h1>
                <p
                  className={`${m.heroRise} mt-6 max-w-2xl text-xl leading-8 text-white/80`}
                  style={delay(750)}
                >
                  {coach.quote}
                </p>
                {coach.isDemo && (
                  <div className="mt-7 inline-flex rounded-full border border-yellow/50 bg-white/5 px-4 py-2 text-xs font-semibold text-yellow">
                    Hồ sơ demo · danh tính minh họa
                  </div>
                )}
                <div
                  className={`${m.heroRise} mt-8 flex flex-wrap gap-4`}
                  style={delay(1000)}
                >
                  <a
                    href="#booking"
                    className="rounded-full bg-yellow px-7 py-4 font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:-translate-y-1 hover:bg-white"
                  >
                    Đặt phiên với {shortName}
                  </a>
                  <a
                    href="#session-details"
                    className="rounded-full border border-white/40 px-7 py-4 font-mono text-xs uppercase tracking-wider text-white transition hover:border-yellow hover:text-yellow"
                  >
                    {hasListedFee ? "Xem phí & lịch khai vấn" : "Xem lịch nhận phiên"}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="story" className="bg-white px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-[var(--page-w)] gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-16">
            <div>
              <p className="font-mono text-sm font-bold uppercase tracking-[.18em] text-[#8a6300]">Hành trình của người đồng hành</p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-blue md:text-5xl">
                <span className="mr-1 inline-block align-[-.08em] font-serif text-7xl italic text-[#8a6300] md:text-8xl">C</span>
                âu chuyện của {shortName}
              </h2>
              {coach.detailsNeedConfirmation && (
                <p className="mt-5 inline-flex rounded-full border border-yellow/70 bg-yellow/15 px-4 py-2 text-xs font-semibold text-blue">
                  Bản nháp minh họa · chờ coach xác nhận trước khi công bố
                </p>
              )}
              {coach.isDemo && (
                <p className="mt-5 inline-flex rounded-full border border-yellow/70 bg-yellow/15 px-4 py-2 text-xs font-semibold text-blue">
                  Hồ sơ demo · thông tin và hình ảnh minh họa
                </p>
              )}
              {!coach.isDemo && coach.storyPhoto && (
                <figure className="mt-8 max-w-sm">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-blue/10 shadow-[0_24px_48px_-32px_rgb(20_40_80/0.6)]">
                    <Image
                      src={coach.storyPhoto.src}
                      alt={coach.storyPhoto.alt}
                      fill
                      sizes={phoneDensityCap(88, "(min-width: 1024px) 24rem, (min-width: 640px) 24rem, 90vw")}
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 text-sm leading-relaxed text-blue/70">
                    {coach.storyPhoto.caption}
                    {coach.storyPhoto.diaryHref && (
                      <Link
                        href={coach.storyPhoto.diaryHref}
                        className="mt-1 block w-fit py-1 font-semibold text-blue underline decoration-yellow decoration-2 underline-offset-4 transition hover:decoration-blue"
                      >
                        Xem nhật ký chuyến đi&nbsp;→
                      </Link>
                    )}
                  </figcaption>
                </figure>
              )}
            </div>
            <div className="space-y-5 text-lg leading-8 text-blue/75">
              {coach.story.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {/* Câu riêng cho thẻ này; không dùng lại coach.quote vì câu đó đã hiện ngay dưới tên ở đầu trang. */}
              {coach.signatureQuote && coach.signatureQuote !== coach.quote && (
                <StoryQuoteTrace>
                  “{coach.signatureQuote}”
                  <p className="mt-4 font-mono text-xs font-bold not-italic uppercase tracking-wider text-yellow">— {coach.name}</p>
                </StoryQuoteTrace>
              )}
            </div>
          </div>
        </section>

        <CoachingJourney coach={coach} />

        <section id="session-details" className="bg-[#f4f6fa] px-6 py-20 md:py-28">
          <div className="mx-auto max-w-[var(--page-w)]">
            <div data-cd-reveal className={`${m.reveal} mb-10 max-w-3xl`}>
              <p className="font-mono text-sm font-bold uppercase tracking-[.18em] text-[#8a6300]">Thông tin phiên khai vấn</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-blue md:text-5xl">Một phiên cùng {shortName}</h2>
              <p className="mt-4 leading-7 text-blue/70">{coach.isDemo || coach.detailsNeedConfirmation ? "Phí và thời gian được hiển thị trước để bạn chủ động sắp xếp. Các hồ sơ minh họa cần được Sunshine Center xác nhận trước khi nhận đăng ký thật." : `${hasListedFee ? "Phí và khung giờ" : "Khung giờ"} dưới đây giúp bạn chủ động sắp xếp. Sau khi bạn gửi yêu cầu, Sunshine Center sẽ gọi lại để chốt lịch phù hợp.`}</p>
            </div>

            <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
              <div data-cd-reveal className={`${m.reveal} ${m.revealLeft} rounded-3xl bg-blue p-7 text-white md:p-9`}>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-yellow">Phí khai vấn</p>
                <p className="mt-3 font-display text-2xl font-bold md:text-3xl">{coach.sessionFee}</p>
                {coach.experienceYears != null || coach.coachingHours != null ? (
                  <>
                    <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6">
                      <div><p className="text-3xl font-extrabold text-yellow"><span className={m.statGlow}>{coach.experienceYears ?? "—"}</span></p><p className="mt-1 text-sm text-white/65">năm cùng Sunshine</p></div>
                      <div><p className="text-3xl font-extrabold text-yellow"><span className={m.statGlow}>{coach.coachingHours ? coach.coachingHours.toLocaleString("vi-VN") : "—"}</span></p><p className="mt-1 text-sm text-white/65">giờ khai vấn</p></div>
                    </div>
                    <p className="mt-6 text-xs leading-5 text-white/55">{coach.isDemo ? "Số liệu minh họa cho giao diện demo." : "Kinh nghiệm và số giờ đang được Sunshine Center xác nhận."}</p>
                  </>
                ) : (
                  <ul className="mt-8 space-y-4 border-t border-white/15 pt-6">
                    {SESSION_BASICS.map(({ icon: Icon, title, desc }) => (
                      <li key={title} className="group flex items-start gap-3.5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-yellow ring-1 ring-white/10 transition-colors duration-500 group-hover:bg-yellow group-hover:text-blue">
                          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block font-semibold text-white">{title}</span>
                          <span className="mt-0.5 block text-sm leading-5 text-white/60">{desc}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div data-cd-reveal style={delay(150)} className={`${m.reveal} ${m.revealRight} rounded-3xl border border-blue/10 bg-white p-7 md:p-9`}>
                <h3 className="font-display text-xl font-bold text-blue md:text-2xl">Khung giờ thường nhận phiên</h3>
                <div className={`${m.chips} mt-5 flex flex-wrap gap-3`}>
                  {coach.availability.map((slot, i) => <span key={slot} style={{ "--i": i } as CSSProperties} className="rounded-full border border-blue/15 bg-[#f7f8fb] px-4 py-2.5 text-sm font-medium text-blue">{slot}</span>)}
                </div>
                <div className="mt-7 grid gap-4 border-t border-blue/10 pt-6 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue/70">Phản hồi & xác nhận lịch</p>
                    <p className="mt-2 font-semibold text-blue">{coach.responseTime}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue/70">Đặt lịch trước</p>
                    <p className="mt-2 font-semibold text-blue">{coach.bookingNoticeHours ? `Tối thiểu ${coach.bookingNoticeHours} giờ` : "Cần xác nhận với coach"}</p>
                  </div>
                </div>
                <p className="mt-5 text-sm leading-6 text-blue/70">Yêu cầu sát giờ cần chờ coach xác nhận trước khi lịch được xem là đã đặt. Sunshine Center sẽ liên hệ lại theo thời gian phản hồi ở trên.</p>
                <Link href="#booking" className="mt-6 inline-flex items-center rounded-full bg-yellow px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:-translate-y-0.5 hover:bg-blue hover:text-white">Gửi yêu cầu đặt phiên</Link>
              </div>
            </div>

            <div className="mt-14">
              <h3 className="font-display text-2xl font-bold text-blue md:text-3xl">Bạn có thể cùng coach hướng tới</h3>
              <div data-cd-reveal className={`${m.reveal} mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
                {coach.outcomes.map((outcome, index) => (
                  <div key={outcome} className="group relative sm:last:odd:col-span-2 lg:last:odd:col-span-1 flex items-start gap-4 overflow-hidden rounded-2xl border border-blue/10 bg-white p-5 shadow-sm shadow-blue/5 transition-all duration-500 hover:-translate-y-1 hover:border-yellow/70 hover:shadow-xl hover:shadow-blue/10">
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue font-display text-sm font-extrabold text-yellow transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">0{index + 1}</span>
                    <p className="pt-1.5 font-semibold leading-6 text-blue">{outcome}</p>
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-yellow to-yellow/0 transition-transform duration-700 group-hover:scale-x-100" />
                  </div>
                ))}
              </div>
              <p className="mt-4 text-sm leading-6 text-blue/70">Kết quả phụ thuộc vào mục tiêu, hoàn cảnh và mức độ tham gia của từng người; nội dung này không phải cam kết bảo đảm kết quả.</p>
            </div>

            <div data-cd-reveal className={`${m.reveal} mt-12 flex flex-col items-start justify-between gap-5 rounded-3xl border border-yellow/50 bg-yellow/15 p-6 md:flex-row md:items-center md:p-8`}>
              <div><h3 className="font-display text-xl font-bold text-blue">Muốn tìm hiểu trước khi gửi yêu cầu?</h3><p className="mt-2 text-sm leading-6 text-blue/70">Liên hệ Sunshine Center để hỏi trước về phí, lịch trống và thời gian phản hồi.</p></div>
              {hasOtherCoaches ? (
                <Link href="/coaching#companions" className="inline-flex shrink-0 items-center rounded-full bg-yellow px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:-translate-y-0.5 hover:bg-white">Xem các coach khác</Link>
              ) : (
                <a href={telHref("0935626186")} className="inline-flex shrink-0 items-center rounded-full bg-yellow px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-blue transition hover:-translate-y-0.5 hover:bg-white">Gọi 0935 626 186</a>
              )}
            </div>
          </div>
        </section>

        <InquiryForm coachName={coach.name} availability={coach.availability} bookingNoticeHours={coach.bookingNoticeHours} />

      </main>
      <div id="footer"><SiteFooter /></div>
    </div>
  );
}
