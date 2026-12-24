"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { phoneDensityCap } from "@/lib/imageSizes";
import Link from "next/link";
import { formatNumber, YEAR_TRIPS, type Place, type YearTrip } from "@/lib/yearJourney";
import { InView } from "./InView";
import styles from "./YearJourney.module.css";

// Phép chiếu đơn giản: kinh độ 100–120, vĩ độ 3–24,5; kinh độ co lại theo vĩ độ trung bình.
const SCALE = 30;
const project = (lon: number, lat: number) => [(lon - 100) * SCALE * 0.97, (24.5 - lat) * SCALE] as const;
const WIDTH = 582;
const HEIGHT = 645;

type Point = [number, number];

/** Đường nét minh họa (không phải bản đồ địa chính), tọa độ gần đúng. */
const VIETNAM: Point[] = [
  [102.15, 22.4], [102.8, 22.55], [103.3, 22.78], [103.9, 22.55], [104.4, 22.75], [105.3, 23.35], [106, 22.95], [106.7, 22.85],
  [106.6, 22.3], [107, 21.95], [108, 21.55], [107.4, 21.2], [106.75, 20.7], [106.55, 20.2], [105.95, 19.9], [105.8, 19.3],
  [105.65, 18.9], [106.1, 18.2], [106.5, 17.8], [106.95, 17.1], [107.7, 16.5], [108.3, 16.1], [108.9, 15.3], [109.1, 14.5],
  [109.25, 13.6], [109.45, 12.75], [109.2, 12.1], [109, 11.4], [108.2, 10.95], [107.2, 10.4], [106.7, 10.2], [106.6, 9.6],
  [105.9, 9.2], [105.3, 8.7], [104.75, 8.6], [104.85, 9.5], [105, 10], [104.5, 10.4], [105.1, 10.95], [105.85, 11], [105.85, 11.6],
  [106.45, 11.7], [107.45, 12.3], [107.55, 13], [107.4, 13.9], [107.55, 14.6], [107.4, 15.2], [107.2, 15.9], [106.65, 16.5],
  [106.3, 17.15], [105.6, 17.8], [105.1, 18.5], [104, 19], [103.95, 19.4], [104.6, 19.65], [104.4, 20.3], [103.7, 20.8],
  [103.1, 20.9], [102.85, 21.6], [102.4, 21.9],
];
const BORNEO: Point[] = [
  [112.4, 3], [113, 3.2], [113.9, 4.3], [114.7, 4.8], [115.4, 5.3], [116, 6], [116.75, 7], [117.2, 6.6], [117.7, 6], [118.3, 5.7],
  [119.2, 5.2], [118.4, 4.5], [117.9, 4.2], [117.6, 3.5], [118, 3],
];
const PARACELS: Point[] = [[111.6, 16.5], [111.9, 16.9], [112.3, 16.8], [112.7, 16.5], [111.7, 16.05], [112.5, 16.15]];
const SPRATLYS: Point[] = [[111.9, 8.65], [112.9, 8.9], [114.3, 11.4], [114.4, 10.2], [113.8, 9.7], [115, 9.8], [115.8, 10.6], [113, 10.1], [114.7, 9]];

const SEA_LABELS = [
  { name: "QĐ. Hoàng Sa", at: project(112.2, 18.6) },
  { name: "QĐ. Trường Sa", at: project(116.7, 13) },
];

const outline = (points: Point[]) =>
  `M${points.map(([lon, lat]) => project(lon, lat).map((value) => value.toFixed(1)).join(" ")).join("L")}Z`;

const HOME: Place = { id: "da-nang", name: "Đà Nẵng", lon: 108.2, lat: 16.05 };

/** Đường cong từ Đà Nẵng tới nơi đến, võng lên phía trên. */
function route(place: Place) {
  const [x1, y1] = project(HOME.lon, HOME.lat);
  const [x2, y2] = project(place.lon, place.lat);
  const bend = 0.18;
  return `M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * bend} ${(y1 + y2) / 2 - Math.abs(x2 - x1) * bend} ${x2} ${y2}`;
}

const PLACES = [...new Map(YEAR_TRIPS.map((trip) => [trip.place.id, trip.place])).values()];

export function JourneyMap({ trips, personal }: { trips: YearTrip[]; personal: boolean }) {
  const [slug, setSlug] = useState<string | null>(null);
  const active = YEAR_TRIPS.find((trip) => trip.slug === slug) ?? trips.at(-1) ?? YEAR_TRIPS[YEAR_TRIPS.length - 1];
  const visited = new Set(trips.map((trip) => trip.slug));
  const lit = new Set(trips.map((trip) => trip.place.id));

  return (
    <InView className={styles.map}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.mapSvg} role="img" aria-label="Bản đồ minh họa: từ Đà Nẵng tới Fansipan, Kinabalu và TP. Hồ Chí Minh">
        <defs>
          <linearGradient id="journey-borneo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.35" stopColor="#24407a" />
            <stop offset="1" stopColor="#24407a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={outline(BORNEO)} fill="url(#journey-borneo)" />
        <path d={outline(VIETNAM)} className={styles.land} />
        {[...PARACELS, ...SPRATLYS].map(([lon, lat]) => {
          const [cx, cy] = project(lon, lat);
          return <circle key={`${lon}-${lat}`} cx={cx} cy={cy} r="2.6" className={styles.island} />;
        })}
        {SEA_LABELS.map(({ name, at }) => (
          <text key={name} x={at[0]} y={at[1]} className={styles.seaLabel}>
            {name}
            <tspan x={at[0]} dy="1.25em">
              (Việt Nam)
            </tspan>
          </text>
        ))}
        {PLACES.map((place, i) => (
          <path
            key={place.id}
            pathLength={1}
            d={route(place)}
            className={styles.route}
            data-lit={lit.has(place.id) ? "" : undefined}
            data-active={active.place.id === place.id ? "" : undefined}
            style={{ "--d": `${300 + i * 450}ms` } as CSSProperties}
          />
        ))}
        {[HOME, ...PLACES].map((place, i) => {
          const [cx, cy] = project(place.lon, place.lat);
          const home = place.id === HOME.id;
          const on = home || lit.has(place.id);
          // Fansipan sát mép trên, Kinabalu sát mép phải: đặt nhãn về phía còn chỗ. Đà Nẵng: tránh quần đảo Hoàng Sa.
          const left = home || place.id === "kinabalu";
          return (
            <g key={place.id} className={styles.pin} data-lit={on ? "" : undefined} style={{ "--d": `${i * 450}ms` } as CSSProperties}>
              {active.place.id === place.id && <circle cx={cx} cy={cy} r="9" className={styles.pulse} />}
              <circle cx={cx} cy={cy} r={home ? 6 : 9} fill={home ? "#fff" : on ? "#fece01" : "#5c74a8"} stroke="#142850" strokeWidth="3" />
              <text x={left ? cx - 16 : cx + 16} y={cy + (place.id === "kinabalu" ? -10 : 6)} textAnchor={left ? "end" : "start"} className={styles.pinLabel}>
                {place.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="min-w-0">
        <ul className={styles.stops}>
          {YEAR_TRIPS.map((trip) => (
            <li key={trip.slug}>
              <button type="button" aria-pressed={active.slug === trip.slug} onClick={() => setSlug(trip.slug)}>
                <span className="block text-sm text-white/75">
                  {trip.when}
                  {personal && visited.has(trip.slug) && " · bạn đã đi"}
                </span>
                <span className="block font-bold text-white">{trip.shortTitle}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link key={active.slug} href={`/programs/${active.slug}`} className={styles.stopCard}>
          <span className="relative block aspect-[4/3] overflow-hidden">
            <Image src={active.image} alt={active.alt} fill sizes={phoneDensityCap(88, "(min-width: 1024px) 480px, 92vw")} className="object-cover" />
          </span>
          <span className="block p-5">
            <span className="block text-sm text-white/75">
              {active.place.name}
              {active.summit && `, ${formatNumber(active.summit)} m`}
            </span>
            <span className="mt-1 block text-lg font-bold text-white">{active.title}</span>
            <span className="mt-2 inline-block font-semibold text-yellow underline underline-offset-4">Xem lại chuyến này</span>
          </span>
        </Link>
      </div>
    </InView>
  );
}
