"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useStoredUser } from "@/lib/useStoredUser";
import { contactHref } from "@/lib/contactHref";
import {
  fetchMyJourney,
  JOURNEY_YEAR,
  totalMembers,
  totalSummit,
  WISH_YEAR,
  YEAR_TRIPS,
  type MyJourney,
} from "@/lib/yearJourney";
import { CountUp } from "./CountUp";
import { InView } from "./InView";
import { JourneyMap } from "./JourneyMap";
import { WishPicker } from "./WishPicker";
import { YearStory } from "./YearStory";
import styles from "./YearJourney.module.css";

const noSubscribe = () => () => {};
const climbs = YEAR_TRIPS.filter((trip) => trip.summit);

const STATS = [
  { value: YEAR_TRIPS.length, suffix: "", label: "chuyến đi cùng nhau" },
  { value: totalMembers(climbs), suffix: "", label: "lượt người lên núi" },
  { value: totalSummit(climbs), suffix: " m", label: `tổng độ cao ${climbs.length} lần tới đỉnh` },
];

export function YearJourney() {
  const user = useStoredUser();
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [loaded, setLoaded] = useState<{ userId: string; journey: MyJourney | null } | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchMyJourney()
      .catch(() => null)
      .then((journey) => {
        if (!cancelled) setLoaded({ userId, journey });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const mine = loaded && loaded.userId === userId ? loaded.journey : null;
  const personal = Boolean(mine?.joined.length);
  const trips = mine?.joined.length ? mine.joined : YEAR_TRIPS;
  // Lựa chọn trong tài khoản về rồi mới dựng khối lời hẹn, để không ghi đè lên nó.
  const wishesReady = hydrated && (!userId || loaded?.userId === userId);

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <h1 className="text-balance font-display text-4xl font-bold leading-[1.12] text-white md:text-6xl">
              {user ? `${user.name}, cùng nhìn lại năm ${JOURNEY_YEAR}` : `Nhìn lại năm ${JOURNEY_YEAR} cùng Sunshine`}
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-white/85">
              {personal
                ? "Đây là những chuyến bạn đã đi cùng chúng mình trong năm qua."
                : "Bốn chuyến đi, ba lần chạm đỉnh và rất nhiều cái ôm. Mời bạn xem lại từng chặng."}
            </p>
            {user && !personal && (
              <p className={styles.sampleNote}>
                Đây là các chuyến của cộng đồng, chưa phải hành trình riêng của bạn. Nếu bạn đã đi cùng, hãy{" "}
                <Link href={contactHref({ concern: "chuyen_di_trai_nghiem", askAbout: `chuyến tôi đã đi năm ${JOURNEY_YEAR}` })}>
                  nhắn Sunshine
                </Link>{" "}
                nhé.
              </p>
            )}
            {mine && mine.registered.length > 0 && (
              <div className="mt-6 text-white/85">
                <p className="font-bold text-white">Bạn đã gửi yêu cầu về</p>
                <ul className="mt-2 space-y-1">
                  {mine.registered.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/programs/${item.slug}`} className="inline-block py-1 underline decoration-yellow underline-offset-4 hover:text-yellow">
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {/* Đổi tài khoản hoặc có dữ liệu riêng thì xem lại từ thẻ đầu. */}
          <YearStory key={`${userId ?? ""}:${personal}`} trips={trips} name={user?.name ?? null} personal={personal} />
        </div>
      </section>

      <section aria-labelledby="cong-dong" className="bg-yellow px-6 py-16 md:py-20">
        <InView className={`${styles.stats} mx-auto max-w-[var(--page-w)]`}>
          <h2 id="cong-dong" className="text-balance font-display text-3xl font-bold leading-tight text-blue md:text-4xl">
            Cả cộng đồng trong năm {JOURNEY_YEAR}
          </h2>
          <dl>
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </InView>
      </section>

      <section aria-labelledby="ban-do" className="bg-blue px-6 py-20 md:py-24">
        <div className="mx-auto max-w-[var(--page-w)]">
          <h2 id="ban-do" className="text-balance font-display text-3xl font-bold leading-tight text-white md:text-5xl">
            {personal ? "Những nơi bạn đã đặt chân tới" : "Những nơi chúng mình đã đặt chân tới"}
          </h2>
          <JourneyMap trips={trips} personal={personal} />
          <p className="mt-6 text-sm text-white/70">
            Bản đồ minh họa. Độ cao Fansipan 3.143 m theo số khắc trên chóp; lần đo năm 2019 cho kết quả 3.147,3 m.
          </p>
        </div>
      </section>

      <section id="loi-hen" aria-labelledby="loi-hen-tieu-de" className="scroll-mt-24 bg-cream px-6 py-20 md:py-24">
        <div className="mx-auto max-w-[var(--page-w)]">
          <h2 id="loi-hen-tieu-de" className="text-balance font-display text-3xl font-bold leading-tight text-blue md:text-5xl">
            Năm {WISH_YEAR}, bạn muốn đi đâu cùng chúng mình?
          </h2>
          <p className="mb-8 mt-4 max-w-[60ch] text-lg text-ink/80">Chọn một hoặc nhiều. Đây chỉ là lời hẹn, chưa phải đăng ký giữ chỗ.</p>
          <div className="min-h-80">
            {wishesReady && <WishPicker key={userId ?? "khach"} user={user} initial={mine?.wishes ?? null} />}
          </div>
        </div>
      </section>
    </>
  );
}
