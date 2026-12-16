import type { CSSProperties } from "react";
import type { ProgramSurvey } from "@/lib/programSurveys";
import ProgramStatsCountUp from "./ProgramStatsCountUp";
import ProgramSurveyReveal from "./ProgramSurveyReveal";
import styles from "./ProgramSurveyResults.module.css";

export default function ProgramSurveyResults({ survey }: { survey: ProgramSurvey }) {
  const { respondents, headline, metrics, quotes } = survey;

  return (
    <section
      id="program-survey"
      aria-labelledby="program-survey-heading"
      className="mt-8 scroll-mt-40"
    >
      <ProgramSurveyReveal className="relative overflow-hidden rounded-[2rem] bg-blue px-7 py-9 text-white shadow-[0_30px_60px_-40px_rgb(20_40_80/0.6)] md:px-12 md:py-12">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -bottom-24 h-64 w-64 rounded-full bg-yellow/15 blur-3xl"
        />
        <h2
          id="program-survey-heading"
          className="relative mb-6 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-yellow"
        >
          <span aria-hidden="true" className="block h-px w-8 bg-yellow" />
          Người tham gia nói gì
        </h2>

        <div data-program-statistics className="relative grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center">
          <div className={styles.headline}>
            <p className="font-editorial font-bold leading-none text-yellow">
              <span className="text-[5rem] md:text-[6.5rem]">
                <ProgramStatsCountUp value={String(headline.count)} />
              </span>
              <span className="text-[2.2rem] text-yellow/70 md:text-[2.8rem]">/{respondents}</span>
            </p>
            <p className="mt-3 max-w-[26ch] font-editorial text-xl font-semibold leading-snug md:text-2xl">
              {headline.label}
            </p>
          </div>

          <ul className="space-y-5">
            {metrics.map((metric, index) => {
              const ratio = respondents > 0 ? metric.count / respondents : 0;
              return (
                <li
                  key={metric.label}
                  className={styles.metric}
                  style={{ "--item-delay": `${180 + index * 140}ms` } as CSSProperties}
                >
                  <p className="flex items-baseline gap-2">
                    <span className="font-editorial text-2xl font-bold text-yellow">
                      {metric.count}/{respondents}
                    </span>
                    <span className="text-sm leading-snug text-white/85 md:text-base">{metric.label}</span>
                  </p>
                  <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div
                      className={`h-full rounded-full bg-yellow ${styles.barFill}`}
                      style={
                        {
                          "--ratio": ratio,
                          "--item-delay": `${260 + index * 140}ms`,
                        } as CSSProperties
                      }
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {quotes.length > 0 && (
          <ul className="relative mt-10 grid gap-4 md:grid-cols-2">
            {quotes.map((quote, index) => (
              <li
                key={`${quote.author}-${index}`}
                className={`rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 ${styles.metric}`}
                style={{ "--item-delay": `${420 + index * 120}ms` } as CSSProperties}
              >
                <blockquote className="font-editorial text-lg leading-relaxed text-white">
                  &ldquo;{quote.text}&rdquo;
                </blockquote>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-yellow/80">
                  {quote.author}
                </p>
              </li>
            ))}
          </ul>
        )}

        <p className="relative mt-8 text-xs text-white/55">
          Khảo sát sau chuyến đi, {respondents} người tham gia trả lời.
        </p>
      </ProgramSurveyReveal>
    </section>
  );
}
