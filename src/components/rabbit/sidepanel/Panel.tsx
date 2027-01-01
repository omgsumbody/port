import { memo } from "react";
import { Icon, type IconName } from "./icons";
import c from "./panel.module.css";

/*
 * Rabbit's Sidepanel. It takes the header and the sections its documentation describes, and draws them. Here it is only looked
 * at, so there is nothing to press in it, and how far its cards have gone is told from outside.
 *
 * What the documentation points at has a name in data-at. Labels and headings are part of it: "value Status" is the value
 * under the label Status.
 */

export type Field = {
  label: string;
  value?: string;
  icon?: IconName;
  tone?: "success" | "danger";
  /** 0 to 100, as a ring with the number beside it. */
  score?: number;
  /** Addresses of pictures, and how many people there are besides. */
  avatars?: string[];
  more?: number;
  tags?: string[];
  /** As wide as there is room for, instead of 136 px. */
  wide?: boolean;
  info?: boolean;
};
export type Block =
  | Field[]
  | { type: "progress"; label: string; value: number; amount: string; caption: string; hint: string }
  | { type: "chart"; label: string; axis: string; points: [string, number][] }
  | { type: "choice"; label: string; options: string[]; value: number }
  /** An option with more to say: what it does, and for how many. */
  | { type: "option"; label: string; says: string; count: string; picked?: boolean }
  /** Every second piece of the text is a link. */
  | { type: "text"; label?: string; text: string[] }
  | { type: "link"; label: string; icon: IconName };
export type Section = {
  label?: string;
  /** Puts the section into the menu. */
  icon?: IconName;
  badge?: number;
  /** The heading of its card, if that isn't the label. */
  title?: string;
  mark?: IconName;
  action?: { label: string; icon?: IconName };
  /** Its values stand 8 px further in. */
  inset?: boolean;
  /** Gives it a card. */
  content?: Block[];
};
export type Panelled = { header: { eyebrow: string; icon: IconName; title: string }; sections: Section[] };
/** How the cards stand: how far they have gone, how long the thumb beside them is, and which section that makes the one being read. */
export type Rolled = { by: number; thumb: number; read?: string };
type Props = Panelled & {
  rolled?: Rolled;
  /** An item of the menu under the pointer, or reached with the keyboard, and the knob under the pointer. */
  hover?: string;
  focus?: string;
};

const SCORE = { cx: 16, cy: 16, r: 13.33, pathLength: 100, transform: "rotate(-90 16 16)" };

function Value({ of: f }: { of: Field }) {
  const at = `value ${f.label}`;
  if (f.score !== undefined) {
    return (
      <div className={c.value} data-at={at} data-is="score" data-tone={f.tone}>
        <svg viewBox="0 0 32 32" width="32" height="32" fill="none">
          <circle {...SCORE} className={c.scoreRest} strokeDasharray={`${99.5 - f.score} 100`} strokeDashoffset={-f.score} />
          <circle {...SCORE} className={c.scoreDone} strokeDasharray={`${f.score - 0.5} 100`} />
        </svg>
        <span data-at="score" data-says="">
          {f.score}
        </span>
      </div>
    );
  }
  if (f.avatars) {
    return (
      <div className={c.value} data-at={at} data-is="media">
        {f.avatars.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} className={c.face} src={src} alt="" width={24} height={24} loading="lazy" />
        ))}
        {f.more && <span>+{f.more}</span>}
      </div>
    );
  }
  if (f.tags) {
    return (
      <div className={c.value} data-at={at} data-is="media">
        {f.tags.map((tag) => (
          <span key={tag} className={c.chip} data-at={`tag ${tag}`}>
            {tag}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className={c.value} data-at={at} data-is={f.icon && "icon"} data-tone={f.tone}>
      {f.icon && (
        <span className={f.icon === "goal" ? c.goal : undefined} data-at={f.icon}>
          <Icon is={f.icon} />
        </span>
      )}
      <span data-at={`text ${f.label}`} data-says={f.tone && ""}>
        {f.value}
      </span>
    </div>
  );
}

// The plot is 362 × 172 inside a drawing of 464 × 235. 100% stands 7 under its top.
const PLOT = { left: 79, right: 441, top: 11, full: 18, base: 183 };
const high = (percent: number) => +(PLOT.base - ((PLOT.base - PLOT.full) * percent) / 100).toFixed(2);

function Chart({ of: b }: { of: Extract<Block, { type: "chart" }> }) {
  const x = (i: number) => +(PLOT.left + ((PLOT.right - PLOT.left) * i) / (b.points.length - 1)).toFixed(2);
  const line = `M${b.points.map(([, v], i) => `${x(i)} ${high(v)}`).join("L")}`;
  return (
    <div className={c.chartBox} data-at="chart">
      <svg className={c.chart} viewBox="0 0 464 235">
        {b.points.map(([name], i) => (
          <g key={name}>
            {i > 0 && <path className={c.gridColumn} d={`M${x(i)} ${PLOT.top}V${PLOT.base}`} />}
            <text x={x(i)} y={202} textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            {v > 0 && <path className={c.gridRow} d={`M${PLOT.left} ${high(v)}H${PLOT.right}`} />}
            <text x={52} y={high(v) + 3.5} textAnchor="end">
              {v}%
            </text>
          </g>
        ))}
        <path className={c.pace} d={`M${PLOT.left} ${PLOT.base}L${PLOT.right} ${PLOT.top}`} />
        <path className={c.area} d={`${line}V${PLOT.base}H${PLOT.left}Z`} />
        <path className={c.axis} d={`M${PLOT.left} ${PLOT.top}V${PLOT.base}H464`} />
        <path className={c.valueLine} d={line} />
        {b.points.map(([name, v], i) => (
          <circle key={name} className={c.dot} cx={x(i)} cy={high(v)} r={4} />
        ))}
        <text transform="translate(8 152) rotate(-90)">{b.label} →</text>
        <text x={260} y={228} textAnchor="middle">
          {b.axis} →
        </text>
      </svg>
    </div>
  );
}

function Content({ of: b, hover }: { of: Block; hover?: string }) {
  if (Array.isArray(b)) {
    return (
      <div className={c.fields}>
        {b.map((f, i) => (
          <div key={i} className={c.field} data-wide={f.wide || undefined}>
            <div className={`${c.over} ${c.label}`}>
              <span data-at={`label ${f.label}`}>{f.label}</span>
              {f.info && <Icon is="about" />}
            </div>
            <Value of={f} />
          </div>
        ))}
      </div>
    );
  }
  switch (b.type) {
    case "progress":
      return (
        <div className={c.progress}>
          <div>
            <div className={`${c.over} ${c.label}`}>{b.label}</div>
            <div className={c.bar} data-at="bar">
              <span className={c.fill} data-at="fill" style={{ width: `${b.value}%` }} />
              <span className={c.knob} data-at="knob" data-state={hover === "knob" ? "hover" : undefined} style={{ left: `${b.value}%` }}>
                <Icon is="slide" />
              </span>
            </div>
            <div className={c.hint}>{b.hint}</div>
          </div>
          <div className={c.sum} data-at="amount" data-says="">
            <b>{b.amount}</b>
            <span className={`${c.over} ${c.label}`}>{b.caption}</span>
          </div>
        </div>
      );
    case "chart":
      return <Chart of={b} />;
    case "choice":
      return (
        <div>
          <div className={`${c.over} ${c.label}`}>{b.label}</div>
          <div className={c.choice}>
            {b.options.map((option, i) => (
              <span key={option} className={c.radio}>
                <i data-at={i === b.value ? "picked" : "not picked"} data-picked={i === b.value || undefined} />
                {option}
              </span>
            ))}
          </div>
        </div>
      );
    case "option":
      return (
        <div className={`${c.radio} ${c.option}`}>
          <i data-picked={b.picked || undefined} />
          <span>
            <b>{b.label}</b>
            <span className={c.label}>{b.says}</span>
            <span className={`${c.chip} ${c.label}`}>{b.count}</span>
          </span>
        </div>
      );
    case "text": {
      const text = <p className={c.text}>{b.text.map((says, i) => (i % 2 ? <span key={says} className={c.link}>{says}</span> : says))}</p>;
      if (!b.label) return text;
      return (
        <div>
          <div className={`${c.over} ${c.label}`}>{b.label}</div>
          {text}
        </div>
      );
    }
    case "link":
      return (
        <div className={c.go} data-at="link">
          <Icon is={b.icon} />
          <b>{b.label}</b>
          <Icon is="open" />
        </div>
      );
  }
}

const Sidepanel = memo(function Sidepanel({ header, sections, rolled, hover, focus }: Props) {
  return (
    <div className={c.panel} data-at="panel">
      <div className={c.head} data-at="head">
        <div className={`${c.eyebrow} ${c.label}`}>
          <Icon is={header.icon} />
          <span data-at="eyebrow">{header.eyebrow}</span>
        </div>
        <div className={`${c.named} ${c.body}`}>
          <b data-at="title">{header.title}</b>
          <span className={c.overflow} data-at="more">
            <Icon is="dots" />
          </span>
        </div>
      </div>
      <div className={c.ground} data-at="ground">
        {sections.some(({ icon }) => icon) && (
          <div className={c.rail} data-at="menu">
            {sections.map(
              ({ label, icon, badge }) =>
                icon && (
                  <div key={label} className={c.item} data-at={`item ${label}`} data-read={rolled?.read === label || undefined} data-state={hover === label ? "hover" : focus === label ? "focus" : undefined}>
                    <span data-at={`icon ${label}`}>
                      <Icon is={icon} />
                      {badge && (
                        <span className={`${c.badge} ${c.labelStrong}`} data-at="badge">
                          {badge}
                        </span>
                      )}
                    </span>
                    <span className={c.label}>{label}</span>
                  </div>
                ),
            )}
          </div>
        )}
        <div className={c.cards} data-at="cards">
          <div className={c.roll} data-at="roll" style={{ transform: `translateY(${-(rolled?.by ?? 0)}px)` }}>
            {sections.map(
              ({ label, title = label, mark, action, inset, content }) =>
                content && (
                  <div key={title} className={c.card} data-at={`card ${label ?? title}`} data-inset={inset || undefined}>
                    <div className={`${c.cardHead} ${c.body}`} data-at={`head of ${label ?? title}`}>
                      {mark && <Icon is={mark} />}
                      <b>{title}</b>
                      {action && (
                        <span className={c.button} data-at="action">
                          {action.icon && <Icon is={action.icon} />}
                          {action.label}
                        </span>
                      )}
                    </div>
                    <div className={`${c.cardBody} ${c.body}`} data-at={`body of ${label ?? title}`}>
                      {content.map((block, i) => (
                        <Content key={i} of={block} hover={hover} />
                      ))}
                    </div>
                  </div>
                ),
            )}
          </div>
          {rolled && rolled.thumb < 1 && <i className={c.thumb} data-at="thumb" style={{ height: `${rolled.thumb * 100}%`, transform: `translateY(${rolled.by * rolled.thumb}px)` }} />}
        </div>
      </div>
    </div>
  );
});
export default Sidepanel;
