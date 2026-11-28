"use client";

import { useEffect, useState } from "react";
import { SAMPLE, HERO, WHAT, PEOPLE, DECISIONS, STAKEHOLDERS } from "@/components/maven/content";
import { SplitRow, SubHeading } from "@/components/v2/ui";

// The first screen of the case study: what Maven is, what it did, who it was for, my part in
// it and the decisions that shaped it. The flows below show each decision working.

const STATES = [
  { label: "As typed", text: SAMPLE.rough, ticks: 2, note: "Kind, true, and missing what changed and what comes next." },
  { label: "Rephrased by Maven", text: SAMPLE.roughRephrase, ticks: 2, note: "Reads better. Says exactly as much." },
  { label: "Plus what only the manager knows", text: SAMPLE.rough + SAMPLE.addition, ticks: 4, note: "Four of four. Something the employee can act on." },
];
const PARTS = ["Context", "Observation", "Impact", "Next steps"];

export default function Landing() {
  return (
    <div className="flex flex-col">
      <header className="grid grid-cols-1 gap-10 pt-2 pb-12 xl:grid-cols-[minmax(0,1fr)_440px] xl:items-end xl:gap-12">
        <div className="flex flex-col gap-5">
          <p className="font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase">{HERO.eyebrow}</p>
          <h1 className="font-editorial text-[64px] leading-[0.95] font-normal tracking-[-0.01em] text-ink lg:text-[88px]">{HERO.title}</h1>
          <p className="max-w-[44ch] font-ui text-xl leading-[1.45] text-graphite lg:text-[22px]">{HERO.lede}</p>
          <a
            href="#flow-1"
            className="group mt-2 inline-flex items-center gap-2.5 self-start rounded-full border border-chalk bg-paper py-2 pr-5 pl-2 font-ui text-[15px] leading-[1.4] font-medium text-ink shadow-soft transition-[border-color,box-shadow] duration-300 hover:border-mist hover:shadow-lift"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-ink text-parchment transition-transform duration-300 ease-[var(--ease-editorial)] group-hover:scale-110" aria-hidden="true">
              <svg width="10" height="12" viewBox="0 0 10 12">
                <path d="M1 1.2v9.6a.6.6 0 0 0 .9.5l7.7-4.8a.6.6 0 0 0 0-1L1.9.7a.6.6 0 0 0-.9.5Z" fill="currentColor" />
              </svg>
            </span>
            Play the three flows
          </a>
        </div>
        <ReviewMorph />
      </header>

      <dl className="grid grid-cols-1 border-y border-chalk sm:grid-cols-3">
        {HERO.stats.map((s, i) => (
          <div key={s.label} className={`flex flex-col gap-2.5 py-7 ${i > 0 ? "border-t border-chalk sm:border-t-0 sm:border-l sm:pl-6" : "sm:pr-6"}`}>
            <dd className="order-1 flex items-baseline gap-2">
              <span className="font-editorial text-[48px] leading-none text-ink tabular-nums xl:text-[64px]">{s.value}</span>
              <span className="font-ui text-sm leading-none font-bold text-gain" aria-hidden="true">
                {s.up ? "▲" : "▼"}
              </span>
            </dd>
            <dt className="order-2 font-ui text-[15px] leading-[1.5] text-graphite">{s.label}</dt>
          </div>
        ))}
      </dl>
      <p className="pt-3 font-ui text-[13px] leading-[1.5] text-ashen">{HERO.statsNote}</p>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-6 pt-12 lg:grid-cols-4">
        {HERO.facts.map(([dt, dd]) => (
          <div key={dt} className="flex flex-col gap-1 border-t border-chalk pt-4">
            <dt className="font-ui text-[13px] leading-[1.4] text-ashen">{dt}</dt>
            <dd className="font-ui text-[15px] leading-[1.5] text-ink">{dd}</dd>
          </div>
        ))}
      </dl>

      <SplitRow label={<SubHeading>What it is</SubHeading>} className="pt-20">
        <p className="font-ui text-base leading-[1.6] text-graphite lg:text-lg">{WHAT.body}</p>
        <ol className="flex flex-col">
          {WHAT.tools.map((t) => (
            <li key={t.name} className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-4 border-b border-chalk py-4 sm:grid-cols-[18px_200px_minmax(0,1fr)_150px]">
              <span aria-hidden="true" className={`mt-1.5 size-2.5 rounded-full ${t.early ? "bg-clay" : "border-[1.5px] border-mist"}`} />
              <span className="font-ui text-[15px] leading-[1.5] font-medium text-ink">{t.name}</span>
              <span className="col-start-2 font-ui text-[15px] leading-[1.5] text-graphite sm:col-start-auto">{t.body}</span>
              <span className="col-start-2 font-ui text-[13px] leading-[1.6] text-ashen sm:col-start-auto sm:text-right">{t.when}</span>
            </li>
          ))}
        </ol>
      </SplitRow>

      <SplitRow label={<SubHeading>Who it is for</SubHeading>} className="pt-20">
        <div className="grid grid-cols-1 border-y border-chalk sm:grid-cols-3">
          {PEOPLE.map((p, i) => (
            <div key={p.title} className={`flex flex-col gap-2 py-6 ${i > 0 ? "border-t border-chalk sm:border-t-0 sm:border-l sm:pl-6" : "sm:pr-6"} ${i === 1 ? "sm:pr-6" : ""}`}>
              <p className="font-ui text-base leading-[1.4] font-medium text-ink">{p.title}</p>
              <p className="font-ui text-[15px] leading-[1.55] text-graphite">{p.body}</p>
            </div>
          ))}
        </div>
      </SplitRow>

      <SplitRow label={<SubHeading>My role</SubHeading>} className="pt-20">
        <p className="font-ui text-base leading-[1.6] text-graphite lg:text-lg">
          The only designer on Maven, from the first question to the last screen. I tied the ask to a number, ran the research,
          turned Google&rsquo;s PAIR and Microsoft&rsquo;s HAX into rules the team built against, chose the interaction pattern, and
          designed every surface with one product lead, six engineers and Mesh&rsquo;s ML team.
        </p>
      </SplitRow>

      <section className="pt-20" aria-labelledby="decisions">
        <div className="flex items-end justify-between gap-8 pb-8">
          <h2 id="decisions" className="font-editorial text-[34px] leading-[1.1] font-normal text-ink lg:text-[40px]">
            Six decisions that shaped it
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DECISIONS.map((d, i) => (
            <a
              key={d.title}
              href={d.href}
              className="group flex flex-col gap-6 rounded-card-lg border border-chalk p-7 transition-[border-color,box-shadow] duration-300 hover:border-mist hover:shadow-soft"
            >
              <span className="font-ui text-sm leading-[1.5] text-pebble tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div className="flex grow flex-col gap-2">
                <h3 className="font-editorial text-[22px] leading-[1.3] font-normal text-ink">{d.title}</h3>
                <p className="font-ui text-[15px] leading-[1.6] text-graphite">{d.body}</p>
              </div>
              <span className="font-ui text-[13px] leading-[1.4] text-ashen transition-colors group-hover:text-ink">{d.where} →</span>
            </a>
          ))}
        </div>
      </section>

      <SplitRow label={<SubHeading>Who I worked with</SubHeading>} className="pt-20">
        <dl className="flex flex-col border-t border-chalk">
          {STAKEHOLDERS.map((p) => (
            <div key={p.who} className="grid grid-cols-1 gap-1 border-b border-chalk py-4 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-6">
              <dt className="font-ui text-[15px] leading-[1.5] font-medium text-ink">{p.who}</dt>
              <dd className="font-ui text-[15px] leading-[1.55] text-graphite">{p.role}</dd>
            </div>
          ))}
        </dl>
      </SplitRow>
    </div>
  );
}

/** The sample review moving through its three states, with the four checks lighting up. */
function ReviewMorph() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % STATES.length), 4200);
    return () => clearInterval(id);
  }, []);
  const st = STATES[i];
  return (
    <figure className="m-0 flex flex-col gap-4 rounded-card-lg bg-stone p-5" aria-label="The same review in three states">
      <div className="flex flex-col gap-3 rounded-card border border-chalk bg-paper p-5 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <span className="font-ui text-[12px] leading-[1.5] tracking-[0.06em] text-ashen uppercase">{st.label}</span>
          <span className="font-ui text-[12px] leading-[1.5] text-ashen tabular-nums">
            {i + 1} / {STATES.length}
          </span>
        </div>
        {/* All three versions share one cell, so the card keeps the height of the longest and nothing below it moves */}
        <div className="grid">
          {STATES.map((x, k) => (
            <p
              key={x.label}
              aria-hidden={k !== i}
              className={`col-start-1 row-start-1 font-ui text-[15px] leading-[1.6] text-ink transition-opacity duration-500 ease-[var(--ease-editorial)] ${k === i ? "opacity-100" : "opacity-0"}`}
            >
              {x.text}
            </p>
          ))}
        </div>
        <ul className="flex flex-wrap gap-1.5" aria-label={`${st.ticks} of 4 parts present`}>
          {PARTS.map((p, k) => {
            const on = k < st.ticks;
            return (
              <li
                key={p}
                className={`rounded-full border px-2.5 py-0.5 font-ui text-[12px] leading-[1.6] transition-colors duration-500 ${on ? "border-gain-line bg-gain-tint text-gain" : "border-chalk text-pebble"}`}
              >
                {on ? "✓" : "○"} {p}
              </li>
            );
          })}
        </ul>
      </div>
      <figcaption className="grid px-1">
        {STATES.map((x, k) => (
          <span
            key={x.label}
            aria-hidden={k !== i}
            className={`col-start-1 row-start-1 font-ui text-[14px] leading-[1.5] text-graphite transition-opacity duration-500 ${k === i ? "opacity-100" : "opacity-0"}`}
          >
            {x.note}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
