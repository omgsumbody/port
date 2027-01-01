"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import s from "@/components/case-study/case.module.css";
import { BackIcon } from "@/components/case-study/icons";
import { cx, Facts, Part, Table } from "@/components/case-study/pieces";
import { still, useReached } from "@/components/case-study/watch";
import { leave } from "@/components/home-cube/leave";
import { UNITS } from "@/components/home-cube/units";
import d from "./doc.module.css";
import Stage from "./Stage";
import { COLORS, LAYERS, RADII, SHADOWS, SIZES, SPACING, TYPE, type Token } from "./tokens";

/** How one component of Rabbit is documented: the headings on the left, all there is to know in the middle, and the Sidepanel itself on the right, showing what is being read. */

const ANATOMY = [
  ["Scrim", "Lies over the page and under the panel."],
  ["Panel", "It runs down to the bottom edge, so only its top corners are round."],
  ["Header", "It stays in place while the cards scroll."],
  ["Section menu", "It marks the card being read."],
  ["Cards", "They scroll. Each has a title and can have one action."],
  ["Values", "Text, people, tags, a score, a progress bar, a chart, a choice or a link."],
];
const COMPONENTS: { name: string; says: string; props: string[][] }[] = [
  {
    name: "Sidepanel",
    says: "One record, with its header, a section menu and scrolling cards.",
    props: [
      ["header", "eyebrow, icon, title", ""],
      ["sections", "label, icon, badge, title, mark, action, inset, content", ""],
      ["modal", "adds the scrim", "true"],
      ["label", "text, otherwise the title", ""],
      ["onSelect", "called with the section picked in the menu", ""],
      ["onClose", "called on Escape and on a click on the scrim", ""],
    ],
  },
  {
    name: "SidepanelHeader",
    says: "An eyebrow, an editable title and its controls, in three variants.",
    props: [
      ["type", "normal, onscroll, extended", "normal"],
      ["eyebrow", "text", ""],
      ["title, placeholder", "text", ""],
      ["avatar", "initials", "none"],
      ["breadcrumb", "label and href, extended only", ""],
      ["tags", "text, shown when collapsed", "none"],
      ["nav", "previous and next record", "true"],
      ["state", "default, hover, focus", "default"],
    ],
  },
  {
    name: "SidepanelTitle",
    says: "Plain text at rest, a field on hover and focus.",
    props: [
      ["value, placeholder", "text", "Untitled"],
      ["avatar", "initials", "none"],
      ["size", "normal 44, extended 36, onscroll 28", "normal"],
      ["label", "its name for a screen reader", "Title"],
      ["state", "default, hover, focus", "default"],
    ],
  },
];
const RULES = [
  ["Leave 32px free at the top and right", "Push it against the edge"],
  ["Keep it 600 wide, with the page in view", "Stretch it over the page"],
  ["Make actions blue", "Give an action a status color"],
  ["Put the number next to the color", "Let the color say it alone"],
  ["Keep the header and menu in place while the cards scroll", "Let the title scroll away"],
  ["Open one panel at a time", "Open a second one on top"],
];

const names = (list: Token[]) => list.map(([name]) => name);
/** The headings, and under each what the right side shows while it is read. */
const PARTS: { id: string; name: string; rows?: string[] }[] = [
  { id: "overview", name: "Overview" },
  { id: "colors", name: "Colors", rows: names(COLORS) },
  { id: "typography", name: "Typography", rows: TYPE.map(({ name }) => name) },
  { id: "spacing", name: "Spacing", rows: names(SPACING) },
  { id: "corner-radius", name: "Corner radius", rows: names(RADII) },
  { id: "shadows", name: "Shadows", rows: names(SHADOWS) },
  { id: "size", name: "Size", rows: names(SIZES) },
  { id: "z-index", name: "Z index", rows: names(LAYERS) },
  { id: "components", name: "Components", rows: COMPONENTS.map(({ name }) => name) },
  { id: "use-cases", name: "Use cases" },
  { id: "do-and-dont", name: "Do and don’t", rows: RULES.map((_, i) => `rule ${i}`) },
  { id: "files", name: "Files" },
];
const ROWS = PARTS.flatMap(({ id, rows = [] }) => [id, ...rows]);

const Head = ({ id, name, children }: { id: string; name: string; children?: ReactNode }) => (
  <>
    <h2 data-see={id}>{name}</h2>
    <p className={s.none}>{children}</p>
  </>
);
const Row = ({ name, see, swatch, value, use, from }: { name: ReactNode; see: [id: string, on: boolean]; swatch?: string; value: string; use: string; from?: string }) => (
  <li data-see={see[0]} data-row="" aria-current={see[1] || undefined}>
    {swatch && <i style={{ background: swatch }} />}
    <span>{name}</span>
    <span>{value}</span>
    <small>{use}</small>
    <small>{from}</small>
  </li>
);
const Tokens = ({ list, see, swatches }: { list: Token[]; see: string; swatches?: boolean }) => (
  <ul className={d.rows} data-swatches={swatches || undefined}>
    {list.map(([name, value, use, from]) => (
      <Row key={name} see={[name, see === name]} swatch={swatches ? value : undefined} name={<><s>sidepanel-</s>{name}</>} value={value} use={use} from={from} />
    ))}
  </ul>
);

const elsewhere = (e: MouseEvent) => e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
const BACK = "/rabbit";

export default function Doc() {
  const router = useRouter();
  const mainRef = useRef<HTMLElement>(null);
  const part = useReached(mainRef, "[data-part]", 0.42);
  const row = useReached(mainRef, "[data-see]", 0.42);
  const [aim, setAim] = useState<string | null>(null); // the heading that was pressed, until the page has got there
  const [pointed, setPointed] = useState<string | null>(null);
  const here = aim ?? PARTS[part].id;
  const see = pointed ?? aim ?? ROWS[row];

  const jump = (e: MouseEvent, id: string) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    const there = () => {
      window.clearTimeout(late);
      window.removeEventListener("scrollend", there);
      setAim(null);
    };
    const late = window.setTimeout(there, 1500);
    window.addEventListener("scrollend", there);
    setAim(id);
    window.history.replaceState(null, "", `#${id}`);
    const place = document.getElementById(id)!;
    place.focus({ preventScroll: true });
    place.scrollIntoView({ behavior: still() ? "auto" : "smooth" });
  };
  const back = (e: MouseEvent) => {
    if (elsewhere(e)) return;
    e.preventDefault();
    leave(BACK, () => router.push(`${BACK}#sidepanel`), () => {});
  };
  // A row that is pointed at is shown at once. Scrolling on, the page decides again, also when the hand moves a little.
  const scrolled = useRef(-Infinity);
  const point = (e: PointerEvent) => {
    if (e.timeStamp - scrolled.current > 300) setPointed((e.target as Element).closest<HTMLElement>("[data-row]")?.dataset.see ?? null);
  };
  useEffect(() => {
    const scrolling = (e: Event) => {
      scrolled.current = e.timeStamp;
      setPointed(null);
    };
    window.addEventListener("scroll", scrolling, { passive: true });
    return () => window.removeEventListener("scroll", scrolling);
  }, []);

  return (
    <div className={cx(UNITS, s.case, d.doc)}>
      <a href={BACK} className={d.back} onClick={back}>
        <BackIcon /> Rabbit
      </a>
      <nav aria-label="Headings of this documentation" className={s.where}>
        <b>Sidepanel</b>
        {PARTS.map(({ id, name }) => (
          <a key={id} href={`#${id}`} aria-current={id === here ? "location" : undefined} onClick={(e) => jump(e, id)}>
            {name}
          </a>
        ))}
      </nav>
      <Stage see={see} />
      <main ref={mainRef} onPointerMove={point} onPointerLeave={() => setPointed(null)}>
        <Part id="overview">
          <h1 data-see="overview">Sidepanel</h1>
          <p className={s.none}>A surface at the right side of the window over a scrim, 32px from the top and 32px from the right, holding one record with its header, a section menu and scrolling cards.</p>
          <div>
            <h2>Anatomy</h2>
            <ol className={d.anatomy}>
              {ANATOMY.map(([name, says]) => (
                <li key={name}>
                  <b>{name}</b>
                  {says}
                </li>
              ))}
            </ol>
          </div>
        </Part>
        <Part id="colors">
          <Head id="colors" name="Colors">
            {COLORS.length} tokens. Each says where its color goes, and which shared color it comes from.
          </Head>
          <Tokens list={COLORS} see={see} swatches />
        </Part>
        <Part id="typography">
          <Head id="typography" name="Typography">
            {TYPE.length} text styles, all in SF Pro. The panel uses the last three, the title of SidepanelHeader the first three.
          </Head>
          <ul className={d.rows}>
            {TYPE.map(({ name, size, line, weight, use }) => (
              <Row key={name} see={[name, see === name]} name={name} value={`${size}/${line}`} use={use} from={weight === 600 ? "semibold" : "regular"} />
            ))}
          </ul>
        </Part>
        <Part id="spacing">
          <Head id="spacing" name="Spacing">
            {SPACING.length} tokens. They keep the panel away from the edges, and its contents apart. A value without a shared name under it belongs to the Sidepanel alone.
          </Head>
          <Tokens list={SPACING} see={see} />
        </Part>
        <Part id="corner-radius">
          <Head id="corner-radius" name="Corner radius">
            {RADII.length} tokens. The panel runs down to the bottom edge, so only its top corners are round.
          </Head>
          <Tokens list={RADII} see={see} />
        </Part>
        <Part id="shadows">
          <Head id="shadows" name="Shadows">
            {SHADOWS.length} tokens. The higher something lies, the bigger its shadow.
          </Head>
          <Tokens list={SHADOWS} see={see} />
        </Part>
        <Part id="size">
          <Head id="size" name="Size">
            {SIZES.length} tokens, for heights, widths and the border of the title field.
          </Head>
          <Tokens list={SIZES} see={see} />
        </Part>
        <Part id="z-index">
          <Head id="z-index" name="Z index">
            {LAYERS.length} tokens. They say what lies on top.
          </Head>
          <Tokens list={LAYERS} see={see} />
        </Part>
        <Part id="components">
          <Head id="components" name="Components">
            Three components share the sidepanel tokens.
          </Head>
          {COMPONENTS.map(({ name, says, props }) => (
            <div key={name} className={s.two} data-see={name}>
              <h3>{name}</h3>
              <p>{says}</p>
              <Table heads={["Property", "Values", "Default"]} rows={props} />
            </div>
          ))}
        </Part>
        <Part id="use-cases">
          <Head id="use-cases" name="Use cases">
            For a closer look at one thing, while the page it came from stays in view.
          </Head>
          <Facts
            rows={[
              [<b key="g">Goals</b>, "Read and update one key result without leaving the list."],
              [<b key="r">Reviews</b>, "Decide what happens with the 492 people you selected."],
            ]}
          />
          <h3 className={s.two}>When to use something else</h3>
          <div className={cx(s.none, d.under)}>
            <Facts
              rows={[
                [<b key="m">Modal</b>, "For a question with a yes or a no."],
                [<b key="p">A full page</b>, "For work that needs the width."],
                [<b key="b">Bottom sheet</b>, "On a phone."],
              ]}
            />
          </div>
        </Part>
        <Part id="do-and-dont">
          <Head id="do-and-dont" name="Do and don’t">
            On the right, each rule is broken once and followed once.
          </Head>
          <ul className={d.rules}>
            <li aria-hidden="true">
              <b>Do</b>
              <b>Don’t</b>
            </li>
            {RULES.map(([right, wrong], i) => (
              <li key={right} data-see={`rule ${i}`} data-row="" aria-current={see === `rule ${i}` || undefined}>
                <span>{right}</span>
                <span>{wrong}</span>
              </li>
            ))}
          </ul>
        </Part>
        <Part id="files">
          <Head id="files" name="Files">
            How the tokens are named, and what changed since v1, the first version of the library.
          </Head>
          <h3>Naming</h3>
          <p className={s.none}>Every token belongs to one of three layers, and its name says which. A component is painted only with its own tokens, those point at the shared ones, and only the last layer holds values.</p>
          <Table
            heads={["Layer", "It says", "For example"]}
            rows={[
              ["Component", "where exactly", "sidepanel-header-onscroll-border"],
              ["Semantic", "what it is for", "border-subtle"],
              ["Primitive", "what it is", "neutral-100"],
            ]}
          />
          <h3 className={s.two}>What changed from v1</h3>
          <div className={s.none}>
            <Table
              heads={["v1", "This version"]}
              rows={[
                ["Colors straight from the palette, or not linked to a variable", "94 tokens of its own. Each color points at a shared one"],
                ["Names mixed value, role and place", "One way to build a name in each layer"],
                ["Header heights 76, 64 and 52", "Kept, each as a token"],
                ["Focus shown on the whole header", "A 2px border on the field"],
                ["A hidden button in every header", "Removed. Actions live in the cards or the overflow menu"],
                ["No panel, scrim, shadow or z index", "600 wide, 32 from the top and the right, over a scrim"],
                ["No motion", "Timings for coming in, leaving and the header collapsing"],
              ]}
            />
          </div>
        </Part>
      </main>
    </div>
  );
}
