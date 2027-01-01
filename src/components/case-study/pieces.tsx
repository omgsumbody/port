import type { CSSProperties, ReactNode } from "react";
import s from "./case.module.css";

// What the parts of a case study are made of. How far one stands from what is above it is a number of lines: one, if nothing
// is said.

export type Gap = "none" | "two" | "four";
export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

/** Lengths in a drawing: the column is 520 of these wide, */
export const p = (n: number) => `calc(var(--p) * ${n})`;
/** and a tile 940 of these. A small label is 13 in both. */
export const q = (n: number) => `calc(var(--q) * ${n})`;

export function Part({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} data-part="" tabIndex={-1} className={s.part}>
      {children}
    </section>
  );
}

/** A piece of a long part. It has a header of its own, which stands in the margin as well. */
export function Sub({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} data-sub="" tabIndex={-1} className={s.sub}>
      {children}
    </section>
  );
}

export function Text({ gap, children }: { gap?: Gap; children: ReactNode }) {
  return <div className={cx(s.text, gap && s[gap])}>{children}</div>;
}

type WorkProps = {
  /** What stands right under it, and at the right end what can be done with it. */
  say?: ReactNode;
  right?: ReactNode;
  /** For who can't see it, if the pictures in it don't say so themselves. */
  label?: string;
  height?: number;
  gap?: Gap;
  children: ReactNode;
};

const Say = ({ say, right }: Pick<WorkProps, "say" | "right">) =>
  (say || right) && (
    <figcaption className={cx(s.small, s.say)}>
      <span>{say}</span>
      {right}
    </figcaption>
  );
const seenAs = (label?: string) => (label ? ({ role: "img", "aria-label": label } as const) : {});

/** Big work: a grey tile, wider than the text. */
export function Tile({ say, right, label, height, gap, children }: WorkProps) {
  return (
    <figure className={cx(gap && s[gap])}>
      <div className={s.tile} style={height ? { height: q(height) } : undefined} {...seenAs(label)}>
        {children}
      </div>
      <Say say={say} right={right} />
    </figure>
  );
}

/** Loose bits, held together by a grey box that is as wide as the text. */
export function Box({ say, right, label, height, gap, children, style }: WorkProps & { style?: CSSProperties }) {
  return (
    <figure className={cx(gap && s[gap])}>
      <div className={cx(s.tile, s.box)} style={{ ...(height && { height: p(height) }), ...style }} {...seenAs(label)}>
        {children}
      </div>
      <Say say={say} right={right} />
    </figure>
  );
}

/** A small drawing: nothing around it, and exactly as wide as the text. */
export function Drawn({ say, label, gap, children }: WorkProps) {
  return (
    <figure className={cx(s.drawn, gap && s[gap])}>
      <div {...seenAs(label)}>{children}</div>
      <Say say={say} />
    </figure>
  );
}

type FactsProps = {
  rows: [ReactNode, ReactNode][];
  /** What stands in the two columns, if they don't say so themselves. */
  heads?: [string, ReactNode];
  numbers?: boolean;
  far?: boolean;
  gap?: Gap;
};
/** Two columns, so the eye goes straight down: names and what they say, or numbers and what they count. */
export function Facts({ rows, heads, numbers, far, gap }: FactsProps) {
  return (
    <dl className={cx(s.facts, gap && s[gap])} data-numbers={numbers || undefined} data-far={far || undefined}>
      {heads?.map((head, i) => (
        <div key={i} aria-hidden="true" className={s.small}>
          {head}
        </div>
      ))}
      {rows.map(([name, says], i) => (
        <div key={i} className="contents">
          <dt>{name}</dt>
          <dd>{says}</dd>
        </div>
      ))}
    </dl>
  );
}

export type Result = { what: string; why: string; before?: string; after: ReactNode; last?: string };
export function Results({ heads, rows }: { heads: string[]; rows: Result[] }) {
  return (
    <table className={s.results}>
      <thead>
        <tr>
          {heads.map((head, i) =>
            head ? (
              <th key={i} scope="col">
                {head}
              </th>
            ) : (
              <td key={i} />
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ what, why, before, after, last }) => (
          <tr key={what}>
            <th scope="row">
              {what}
              <span>{why}</span>
            </th>
            {before && <td className={s.before}>{before}</td>}
            <td className={s.after}>{after}</td>
            {last !== undefined && <td>{last}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Three columns of words. The first one names the row. */
export function Table({ heads, rows, gap }: { heads: string[]; rows: string[][]; gap?: Gap }) {
  return (
    <table className={cx(s.table, gap && s[gap])}>
      <thead className={s.small}>
        <tr>
          {heads.map((head) => (
            <th key={head} scope="col">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells.map((cell, i) => (
              <td key={i}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** What was seen on the left, and what came of it on the right. */
export function Lists({ lists }: { lists: { name: string; items: string[] }[] }) {
  return (
    <div className={s.lists}>
      {lists.map(({ name, items }) => (
        <div key={name}>
          <p className={s.small}>{name}</p>
          <List items={items} />
        </div>
      ))}
    </div>
  );
}
export function List({ items }: { items: string[] }) {
  return (
    <ul className={s.items}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Several lines in one place, of which one can be read. */
export function Swap({ at, list }: { at: number; list: string[] }) {
  return (
    <span className={s.swap}>
      {list.map((says, i) => (
        <span key={says} data-on={i === at || undefined} aria-hidden={i !== at}>
          {says}
        </span>
      ))}
    </span>
  );
}

/** Two signs, and one of them holds. */
export function Picks({ names, at, onPick }: { names: string[]; at: number; onPick: (i: number) => void }) {
  return (
    <span className={s.picks}>
      {names.map((name, i) => (
        <button key={name} type="button" className={s.tool} aria-pressed={i === at} onClick={() => onPick(i)}>
          {name}
        </button>
      ))}
    </span>
  );
}
