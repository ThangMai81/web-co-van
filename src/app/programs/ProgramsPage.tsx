import type { ReactNode } from "react";
import Link from "next/link";
import { siteUrl } from "@/lib/siteUrl";
import { contactHref } from "@/lib/contactHref";
import { CATEGORY_LABELS } from "@/lib/programLabels";
import { JsonLd } from "@/components/seo/JsonLd";
import ProgramGrid from "@/components/programs/ProgramGrid";
import NextTripPromoCard from "@/components/programs/NextTripPromoCard";
import GalleryPromoCard from "@/components/programs/GalleryPromoCard";
import {
  ProgramJourneyCurve,
  ProgramJourneySequenceProvider,
  ProgramJourneyStats,
} from "@/components/programs/ProgramJourneySequence";
import { ProgramFlowTimeline } from "@/components/programs/ProgramFlowTimeline";
import { ProgramFAQ } from "@/components/programs/ProgramFAQ";
import ProgramFilterBar from "@/components/programs/ProgramFilterBar";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import CatalogListUnavailable from "@/components/ui/CatalogListUnavailable";
import { HeroLineMaskReveal } from "@/components/ui/HeroLineMaskReveal";
import motionStyles from "@/components/ui/PhysicalHeroMotion.module.css";
import type { Program, ProgramCategory } from "@/types/program";
import { getCachedApiJson } from "@/lib/apiCache";

type CatalogListResult<T> =
  | { kind: "loaded"; items: T[] }
  | { kind: "unavailable" };

async function getPrograms(
  category?: string,
  status?: string,
  sort?: string,
): Promise<CatalogListResult<Program>> {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  if (status) query.set("status", status);
  if (sort) query.set("sort", sort);

  try {
    const json: unknown = await getCachedApiJson(
      `/api/programs?${query.toString()}`,
    );
    if (
      typeof json !== "object" ||
      json === null ||
      !("data" in json) ||
      !Array.isArray(json.data)
    ) {
      return { kind: "unavailable" };
    }

    return { kind: "loaded", items: json.data as Program[] };
  } catch {
    return { kind: "unavailable" };
  }
}

export default async function ProgramsPage({
  category,
  status,
  sort,
}: {
  category?: string;
  status?: string;
  sort?: string;
}) {
  const result = await getPrograms(category, status, sort);
  const isLoaded = result.kind === "loaded";
  const programs = isLoaded ? result.items : [];

  const showSplit = !status && !sort;
  const upcoming = programs.filter((p) => p.status === "upcoming");
  const past = programs.filter((p) => p.status === "past");
  const journeyPrograms = showSplit ? [...upcoming, ...past] : programs;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: programs.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${siteUrl()}/programs/${p.slug}`,
      name: p.title,
    })),
  };

  return (
    <ProgramJourneySequenceProvider
      hasPrograms={isLoaded && journeyPrograms.length > 0}
    >
      <main className="min-h-svh bg-white">
      {isLoaded && <JsonLd data={jsonLd} />}

      <header className="relative overflow-clip bg-blue pb-12 pt-[88px] sm:pb-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-yellow/20 blur-3xl" />
        {isLoaded && <ProgramJourneyCurve items={journeyPrograms} />}
        <div
          className={[
            "relative z-10 mx-auto grid max-w-[var(--page-w)] gap-8 px-6",
            isLoaded
              ? "lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.68fr)] lg:items-end"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div className="min-w-0">
            <Breadcrumb
              className={motionStyles.programsBreadcrumb}
              variant="light"
              items={[
                { label: "Trang chủ", href: "/" },
                { label: "Chương trình" },
              ]}
            />

            <div
              className={[
                motionStyles.programsKicker,
                "mb-4 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-yellow sm:text-sm",
              ].join(" ")}
            >
              <span
                className={[
                  motionStyles.programsKickerAccent,
                  "block h-px w-6 bg-yellow",
                ].join(" ")}
              />
              Chương trình
            </div>
            <HeroLineMaskReveal>
              <h1 className="max-w-[18ch] font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                Những hành trình của Sunshine Center
              </h1>
            </HeroLineMaskReveal>
            <p
              className={[
                motionStyles.programsDescription,
                "mt-4 max-w-[60ch] text-sm leading-6 text-white/80 sm:text-base",
              ].join(" ")}
            >
              Từ trại hè, leo núi, workshop đến những buổi off chữa lành — mỗi
              chương trình là một trải nghiệm để kết nối và trưởng thành.
            </p>
          </div>

          {isLoaded && (
            <ProgramJourneyStats
              total={programs.length}
              upcoming={upcoming.length}
            />
          )}
        </div>
      </header>

      <nav
        aria-label="Lọc chương trình"
        className="z-30 border-b border-blue/10 bg-white/95 py-4 shadow-sm shadow-blue/5 backdrop-blur-sm"
      >
        <div className="mx-auto max-w-[var(--page-w)] px-6">
          <ProgramFilterBar
            activeCategory={category}
            activeStatus={status}
            activeSort={sort}
          />
        </div>
      </nav>

      <section aria-label="Danh sách chương trình" className="bg-blue/[0.025] py-10 md:py-14">
        <div className="mx-auto max-w-[var(--page-w)] px-6">
          {/* Bấm lọc giữ con trỏ ở nút lọc: báo số chương trình cho máy đọc màn hình. */}
          <p role="status" className="sr-only">
            {isLoaded && (category || status)
              ? programs.length === 0
                ? "Chưa có chương trình nào phù hợp với bộ lọc."
                : `${programs.length} chương trình phù hợp.`
              : ""}
          </p>
          {!isLoaded ? (
            <CatalogListUnavailable />
          ) : programs.length === 0 ? (
            <ProgramsEmptyState category={category} status={status} />
          ) : showSplit ? (
            <div className="space-y-12 md:space-y-14">
              {upcoming.length > 0 && (
                <ProgramGroup
                  title="Sắp diễn ra"
                  dotClassName="bg-yellow"
                  items={upcoming}
                  journeyBridgeTarget={upcoming.length > 0}
                  endCard={!category || category === "leo-nui" ? <NextTripPromoCard itemCount={upcoming.length} /> : null}
                />
              )}
              {upcoming.length === 0 && category === "leo-nui" && <NextTripPromoCard itemCount={0} />}
              {past.length > 0 && (
                <ProgramGroup
                  title="Đã diễn ra"
                  dotClassName="bg-blue/30"
                  items={past}
                  journeyBridgeTarget={upcoming.length === 0}
                  endCard={<GalleryPromoCard itemCount={past.length} />}
                />
              )}
            </div>
          ) : (
            <>
              <h2 className="sr-only">Danh sách chương trình</h2>
              <ProgramGrid items={programs} journeyBridgeTarget />
            </>
          )}
        </div>
      </section>

      <ProgramFlowTimeline />
      <ProgramFAQ />
      </main>
    </ProgramJourneySequenceProvider>
  );
}

function ProgramGroup({
  title,
  dotClassName,
  items,
  journeyBridgeTarget = false,
  endCard,
}: {
  title: string;
  dotClassName: string;
  items: Program[];
  journeyBridgeTarget?: boolean;
  endCard?: ReactNode;
}) {
  // id không được có dấu cách: "Sắp diễn ra" -> "group-sap-dien-ra".
  const headingId = `group-${title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
  return (
    <section aria-labelledby={headingId}>
      <div className="mb-6 flex items-center gap-4">
        <span className="relative flex h-3 w-3">
          {dotClassName === "bg-yellow" && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow/60 motion-reduce:animate-none" />
          )}
          <span className={`relative inline-flex h-3 w-3 rounded-full ${dotClassName}`} />
        </span>
        <h2 id={headingId} className="font-display text-2xl font-bold text-blue md:text-3xl">
          {title}
        </h2>
        <span className="rounded-full bg-blue px-3 py-1 text-xs font-bold text-yellow">
          {items.length}
        </span>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-blue/20 to-transparent" />
      </div>
      <ProgramGrid items={items} journeyBridgeTarget={journeyBridgeTarget} endCard={endCard} />
    </section>
  );
}

/**
 * Lọc ra 0 chương trình (vd. "Leo núi" + "Sắp diễn ra" khi chưa có lịch mới): trước đây chỉ có một dòng chữ,
 * không có lối đi tiếp. Giờ có nút bỏ bớt bộ lọc và nút hỏi lịch sắp tới — giống trang khóa học.
 */
function ProgramsEmptyState({ category, status }: { category?: string; status?: string }) {
  const categoryLabel = category ? CATEGORY_LABELS[category as ProgramCategory] : undefined;
  // Đang lọc cả loại lẫn thời gian → giữ loại, bỏ thời gian; còn lại → xem tất cả.
  const widen =
    categoryLabel && status
      ? { href: `/programs?${new URLSearchParams({ category: category! })}`, label: `Xem mọi chương trình ${categoryLabel}` }
      : { href: "/programs", label: "Xem tất cả chương trình" };
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-blue/10 bg-white p-8 text-center shadow-sm">
      <p className="font-medium text-blue">Chưa có chương trình nào phù hợp với bộ lọc.</p>
      <p className="mt-2 text-sm text-blue/70">
        {status === "upcoming"
          ? "Lịch mới sẽ được cập nhật sớm. Bạn có thể xem các chương trình đã diễn ra, hoặc để lại thông tin để được báo khi có lịch."
          : "Bạn thử bỏ bớt bộ lọc, hoặc hỏi chúng tôi về chương trình bạn quan tâm."}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={widen.href}
          scroll={false}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-blue px-6 py-3 text-sm font-semibold text-white hover:bg-blue/90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          {widen.label}
        </Link>
        <Link
          href={contactHref({
            concern: "chuyen_di_trai_nghiem",
            askAbout: categoryLabel ? `lịch chương trình ${categoryLabel} sắp tới` : "lịch chương trình sắp tới",
          })}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-blue/20 px-6 py-3 text-sm font-semibold text-blue hover:bg-blue/5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
        >
          Hỏi lịch sắp tới
        </Link>
      </div>
    </div>
  );
}
