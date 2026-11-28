import { STAGES, CLOSING, type Stage } from "@/components/maven/content";
import { Summarizable, SummarizeButton, SummaryText } from "@/components/v2/Summarize";

// The full story in the seven stages a big company runs, each with the thing that stage
// produced. Every block can be summarised, like the rest of the portfolio.

export default function Story() {
  return (
    <div className="flex flex-col">
      <header id="story" className="flex scroll-mt-24 flex-col gap-3 pb-6">
        <p className="font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase">The story</p>
        <h2 className="max-w-[24ch] font-editorial text-[34px] leading-[1.1] font-normal text-ink lg:text-[40px]">
          The seven stages a big company runs, at a company of 150
        </h2>
        <p className="max-w-[62ch] font-ui text-base leading-[1.6] text-graphite">
          Two tools in three weeks, the rest in two months. The process didn&rsquo;t shrink. The scope did.
        </p>
      </header>
      {STAGES.map((st) => (
        <StageBlock key={st.id} st={st} />
      ))}
      <section aria-label="Closing" className="flex flex-col items-center gap-5 border-t border-chalk pt-20 text-center">
        <p className="max-w-[26ch] font-editorial text-[28px] leading-[1.3] text-balance text-ink lg:text-[34px]">{CLOSING}</p>
      </section>
    </div>
  );
}

function StageBlock({ st }: { st: Stage }) {
  return (
    <Summarizable summary={st.summary}>
      <article id={st.id} className="grid scroll-mt-24 grid-cols-1 gap-6 border-t border-chalk py-14 xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-12">
        <div className="flex flex-col gap-4">
          <span aria-hidden="true" className="font-editorial text-[72px] leading-[0.9] text-[#d6d5d0] tabular-nums">
            {st.n}
          </span>
          <div className="flex flex-col gap-2">
            <p className="font-ui text-[13px] leading-[1.4] text-ashen">{st.name}</p>
            <h3 className="font-editorial text-[26px] leading-[1.25] font-normal text-ink">{st.claim}</h3>
          </div>
          <SummarizeButton className="self-start" />
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <SummaryText className="font-ui text-base leading-[1.65] text-graphite lg:text-[17px]">
            <div className="flex flex-col gap-4">
              {st.body.map((p) => (
                <p key={p.slice(0, 24)} className="font-ui text-base leading-[1.65] text-graphite lg:text-[17px]">
                  {p}
                </p>
              ))}
            </div>
          </SummaryText>
          <Artifact n={st.n} />
        </div>
      </article>
    </Summarizable>
  );
}

function Artifact({ n }: { n: number }) {
  switch (n) {
    case 1:
      return <Chain />;
    case 2:
      return <PainPoints />;
    case 3:
      return <Roadmap />;
    case 4:
      return <Directions />;
    case 5:
      return <Rule />;
    case 6:
      return <Releases />;
    default:
      return <Results />;
  }
}

function Figure({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="m-0 flex flex-col gap-4 rounded-card-lg bg-stone p-5 lg:p-7">
      <figcaption className="font-ui text-xs leading-[1.5] tracking-[0.06em] text-ashen uppercase">{label}</figcaption>
      {children}
    </figure>
  );
}

function Chain() {
  const links = ["Reviews get easier, faster and better", "The buyer saves money", "Mesh sells more", "Revenue"];
  const jobs: [string, boolean, string][] = [
    ["Remember what the person did", true, "The facts already sit in Mesh."],
    ["Get the first words down", true, "As a suggestion the manager can ignore."],
    ["Check the review is complete", true, "A fixed framework, checked the same way."],
    ["Improve wording and tone", true, "Only the phrasing moves."],
    ["Decide the rating", false, "It’s the manager’s judgement, and it affects pay."],
    ["Submit the review", false, "Accountability stays with a person."],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Figure label="The chain I drew">
        <ol className="flex flex-col gap-2">
          {links.map((l, i) => (
            <li key={l} className="flex flex-col items-start gap-2">
              <span className={`rounded-xl px-4 py-3 font-ui text-[15px] leading-[1.4] ${i === links.length - 1 ? "bg-ink text-parchment" : "border border-chalk bg-paper text-ink"}`}>{l}</span>
              {i < links.length - 1 && (
                <span aria-hidden="true" className="pl-5 font-ui text-sm leading-none text-pebble">
                  ↓
                </span>
              )}
            </li>
          ))}
        </ol>
      </Figure>
      <Figure label="Should AI do this job?">
        <ul className="flex flex-col">
          {jobs.map(([job, yes, why]) => (
            <li key={job} className="grid grid-cols-[minmax(0,1fr)_44px] gap-x-3 border-b border-chalk py-2.5 last:border-b-0">
              <span className="font-ui text-[14px] leading-[1.45] text-ink">
                {job}
                <span className="block text-[13px] text-ashen">{why}</span>
              </span>
              <span className={`self-start rounded-md px-2 py-0.5 text-center font-ui text-[12px] leading-[1.6] font-medium ${yes ? "bg-gain-tint text-gain" : "bg-[#f6e9e5] text-loss"}`}>
                {yes ? "Yes" : "No"}
              </span>
            </li>
          ))}
        </ul>
      </Figure>
    </div>
  );
}

function PainPoints() {
  const rows: { stage: string; breaks: string; size: string; share?: number; tool: string }[] = [
    { stage: "Recall", breaks: "Leaves the form to find what happened", size: "64% of reviews paused midway", share: 64, tool: "Summaries" },
    { stage: "Start", breaks: "An empty box and no first line", size: "~45 minutes on one form", tool: "Maven Recommends" },
    { stage: "Say something", breaks: "Two or three generic words", size: "38% were three words or fewer", share: 38, tool: "Framework analysis" },
    { stage: "Wording", breaks: "Types, deletes, retypes", size: "3.6 edits per question", tool: "Rephrasing, tone" },
    { stage: "Follow through", breaks: "No next step for the employee", size: "74% had no next step", share: 74, tool: "Framework analysis, next steps" },
  ];
  return (
    <Figure label="Where a review breaks, sized from Mixpanel and 20 Hotjar recordings">
      <ul className="flex flex-col">
        {rows.map((r) => (
          <li key={r.stage} className="grid grid-cols-1 gap-x-6 gap-y-2 border-b border-chalk py-4 last:border-b-0 md:grid-cols-[150px_minmax(0,1fr)_220px]">
            <span className="font-ui text-[15px] leading-[1.45] font-medium text-ink">{r.stage}</span>
            <span className="flex flex-col gap-2">
              <span className="font-ui text-[14px] leading-[1.45] text-graphite">{r.breaks}</span>
              {r.share !== undefined && (
                <span className="block h-1.5 w-full overflow-hidden rounded-full bg-chalk" aria-hidden="true">
                  <span className="block h-full rounded-full bg-loss" style={{ width: `${r.share}%` }} />
                </span>
              )}
            </span>
            <span className="flex flex-col font-ui text-[14px] leading-[1.45]">
              <span className="text-ink tabular-nums">{r.size}</span>
              <span className="text-ashen">Answered by: {r.tool}</span>
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}

function Roadmap() {
  const parts: [string, string, string][] = [
    ["Context", "When and where?", "A project, period or situation is named"],
    ["Observation", "What did the person do?", "Something they did, not a label"],
    ["Impact", "What changed because of it?", "A result for the team, customer or business"],
    ["Next steps", "What should happen now?", "A concrete action for the next period"],
  ];
  const tools: [string, string, boolean][] = [
    ["Rephrasing", "Rewords the review", true],
    ["Tonality control", "Rewords the review", true],
    ["Framework analysis", "Gate: agrees with a human reader", false],
    ["Summaries", "Gate: goals, reviews and 1:1s wired in", false],
    ["Maven Recommends", "Gate: the same data wired in", false],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Figure label="Quality, as four checks (COIN)">
        <ul className="flex flex-col">
          {parts.map(([p, q, tick]) => (
            <li key={p} className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 border-b border-chalk py-2.5 last:border-b-0">
              <span className="font-ui text-[14px] leading-[1.45] font-medium text-ink">{p}</span>
              <span className="font-ui text-[14px] leading-[1.45] text-graphite">
                {q}
                <span className="block text-[13px] text-ashen">Tick when: {tick}</span>
              </span>
            </li>
          ))}
        </ul>
      </Figure>
      <Figure label="The roadmap: reword first, claims behind gates">
        <ul className="flex flex-col gap-2">
          {tools.map(([t, g, now]) => (
            <li key={t} className={`flex flex-col rounded-xl px-4 py-3 ${now ? "bg-ink text-parchment" : "border border-dashed border-mist bg-paper text-ink"}`}>
              <span className="font-ui text-[15px] leading-[1.4] font-medium">{t}</span>
              <span className={`font-ui text-[13px] leading-[1.45] ${now ? "text-mist" : "text-ashen"}`}>{now ? `VC demo, week 3 · ${g}` : g}</span>
            </li>
          ))}
        </ul>
      </Figure>
    </div>
  );
}

function Directions() {
  const box = "rounded-md border border-mist bg-paper";
  return (
    <Figure label="Three places Maven could live">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { k: "A", name: "In the box", verdict: "Fastest. The manager’s words change under their hands." },
          { k: "B", name: "Under the box", verdict: "Clear, and enough for two tools. No room for more." },
          { k: "C", name: "Beside the box", verdict: "Costs width. Holds everything that shipped next." },
        ].map((d) => (
          <div key={d.k} className="flex flex-col gap-3">
            <div className={`flex h-[150px] flex-col gap-2 rounded-xl border p-3 ${d.k === "C" ? "border-ink bg-paper" : "border-chalk bg-paper"}`} aria-hidden="true">
              <div className="h-2 w-2/5 rounded bg-chalk" />
              <div className="flex min-h-0 flex-1 gap-2">
                {/* As shipped: Maven's panel on the left, the manager's draft on the right */}
                {d.k === "C" && <div className="w-[34%] rounded-md bg-[#e6f1fd] ring-1 ring-[#1565bc]/40" />}
                <div className={`flex flex-1 flex-col gap-1.5 p-2 ${box}`}>
                  <div className="h-1.5 w-4/5 rounded bg-chalk" />
                  {d.k === "A" && <div className="h-5 rounded bg-[#e6f1fd] ring-1 ring-[#1565bc]/40" />}
                  <div className="h-1.5 w-3/5 rounded bg-chalk" />
                </div>
              </div>
              {d.k === "B" && (
                <div className="flex gap-1.5">
                  <div className="h-4 w-12 rounded bg-[#e6f1fd] ring-1 ring-[#1565bc]/40" />
                  <div className="h-4 w-12 rounded bg-[#e6f1fd] ring-1 ring-[#1565bc]/40" />
                </div>
              )}
            </div>
            <p className="font-ui text-[15px] leading-[1.4] font-medium text-ink">
              {d.k} · {d.name}
              {d.k === "C" && <span className="ml-2 rounded-md bg-ink px-1.5 py-0.5 align-middle font-ui text-[11px] leading-[1.6] font-normal text-parchment">Chosen</span>}
            </p>
            <p className="font-ui text-[14px] leading-[1.5] text-graphite">{d.verdict}</p>
          </div>
        ))}
      </div>
    </Figure>
  );
}

function Rule() {
  const fails: [string, string][] = [
    ["A rephrase changes what the manager meant", "Their own draft, untouched until they choose"],
    ["The tone lands harder or softer than intended", "A slider they set, and can set again"],
    ["A summary misreads past work", "A label that says it’s generated, and “Is this useful?”"],
    ["A recommendation doesn’t fit the person", "Thumbs down, a panel that collapses"],
    ["The analysis misjudges a review", "One line of reasoning per check, and Analyze again"],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Figure label="One rule, every surface">
        <ol className="flex flex-col">
          {["It says it is Maven’s.", "The manager can say it is wrong.", "Nothing changes until they press a button."].map((r, i) => (
            <li key={r} className="flex gap-3 border-b border-chalk py-3 last:border-b-0">
              <span className="font-ui text-sm leading-[1.6] text-pebble tabular-nums">{i + 1}</span>
              <span className="font-editorial text-[20px] leading-[1.35] text-ink">{r}</span>
            </li>
          ))}
        </ol>
      </Figure>
      <Figure label="How Maven can be wrong, and what the manager has">
        <ul className="flex flex-col">
          {fails.map(([w, h]) => (
            <li key={w} className="grid grid-cols-1 gap-1 border-b border-chalk py-2.5 last:border-b-0 sm:grid-cols-2 sm:gap-4">
              <span className="font-ui text-[14px] leading-[1.45] text-ink">{w}</span>
              <span className="font-ui text-[14px] leading-[1.45] text-graphite">{h}</span>
            </li>
          ))}
        </ul>
      </Figure>
    </div>
  );
}

function Releases() {
  const rel: [string, string, string][] = [
    ["Week 3", "The VC demo", "Rephrasing and tonality control, live in the product. Investors liked it; we left with a feature expansion list."],
    ["+2 months", "The full co-pilot", "Framework analysis and summaries first, Maven Recommends last."],
    ["After", "Mesh’s price list", "Maven Assistant in every plan. Maven Recommends and Maven Coach in the $8 and $12 plans."],
  ];
  return (
    <Figure label="Three releases">
      <ol className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {rel.map(([when, what, body], i) => (
          <li key={what} className="flex flex-col gap-2 border-t-2 border-ink pt-4" style={{ opacity: 1 - i * 0.12 }}>
            <span className="font-ui text-[13px] leading-[1.4] text-ashen tabular-nums">{when}</span>
            <span className="font-editorial text-[22px] leading-[1.25] text-ink">{what}</span>
            <span className="font-ui text-[14px] leading-[1.55] text-graphite">{body}</span>
          </li>
        ))}
      </ol>
    </Figure>
  );
}

function Results() {
  const before: [string, string][] = [
    ["~45 min", "on one review form"],
    ["3.6", "edits per question"],
    ["38%", "of reviews three words or fewer"],
    ["74%", "of reviews with no next step"],
  ];
  const after: [string, string][] = [
    ["60%", "less time per review form"],
    ["215%", "improvement in feedback quality"],
    ["$5,000", "saved per manager, up to"],
  ];
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Figure label="Before Maven">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
          {before.map(([v, l]) => (
            <div key={l} className="flex flex-col gap-1">
              <dd className="order-1 font-editorial text-[32px] leading-none text-loss tabular-nums">{v}</dd>
              <dt className="order-2 font-ui text-[13px] leading-[1.45] text-graphite">{l}</dt>
            </div>
          ))}
        </dl>
      </Figure>
      <Figure label="After, published by Mesh for DANA">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
          {after.map(([v, l]) => (
            <div key={l} className="flex flex-col gap-1">
              <dd className="order-1 font-editorial text-[32px] leading-none text-gain tabular-nums">{v}</dd>
              <dt className="order-2 font-ui text-[13px] leading-[1.45] text-graphite">{l}</dt>
            </div>
          ))}
        </dl>
      </Figure>
    </div>
  );
}
