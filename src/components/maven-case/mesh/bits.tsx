import type { ReactNode } from "react";
import m from "./mesh.module.css";
import { ASKS, COIN, changes, has, type Fact } from "./sample";

// The small things Mesh's screens are made of. They have Mesh's own type, colours and lines.

type IconProps = { size?: number; width?: number; children: ReactNode };
const Icon = ({ size = 16, width = 1.8, children }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);
export const CopyIcon = () => (
  <Icon>
    <rect x="8" y="8" width="14" height="14" rx="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </Icon>
);
export const DoneIcon = ({ size = 16, width = 2.4 }: { size?: number; width?: number }) => (
  <Icon size={size} width={width}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);
export const ShutIcon = ({ size = 14 }: { size?: number }) => (
  <Icon size={size} width={2}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);
export const UpIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
  </Icon>
);
export const DownIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
  </Icon>
);
export const ChevronIcon = ({ turn = 0 }: { turn?: number }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ rotate: `${turn}deg` }}>
    <path d="m4 6 4 4 4-4" />
  </svg>
);
export const InfoIcon = () => (
  <Icon size={14}>
    <path d="M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M12 16v-4.5M12 8h.01" />
  </Icon>
);
export const ToneIcon = () => (
  <Icon size={14}>
    <path d="M4 8h9M17 8h3M4 16h3M11 16h9M17 8a2 2 0 1 0-4 0 2 2 0 0 0 4 0M11 16a2 2 0 1 0-4 0 2 2 0 0 0 4 0" />
  </Icon>
);
export const RephraseIcon = () => (
  <Icon size={14}>
    <path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />
  </Icon>
);
export const AnalyzeIcon = () => (
  <Icon size={14}>
    <path d="M17 11a6 6 0 1 0-12 0 6 6 0 0 0 12 0M20 20l-4-4" />
  </Icon>
);
export const ChartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M2.5 15.5h13M5 12.5V8M9 12.5V4.5M13 12.5V7" />
  </svg>
);

/* eslint-disable @next/next/no-img-element -- small drawings, nothing to make smaller */
export const Mark = () => <img src="/maven/mesh-mark.svg" alt="" width={20} height={20} />;
export const Bird = () => <img src="/maven/bird-button.svg" alt="" width={24} height={24} />;
export const BirdHead = ({ size = 24 }: { size?: number }) => <img src="/maven/bird-header.svg" alt="" width={size} height={size} />;
/* eslint-enable @next/next/no-img-element */

/** The line in Maven's colours. */
export const Rainbow = ({ pale }: { pale?: boolean }) => <div aria-hidden="true" className={m.rainbow} data-pale={pale || undefined} />;

/** Bold, italic, underlined and two kinds of lists, as they stand under everything that is written. */
export const Formats = () => (
  <div aria-hidden="true" className={m.formats}>
    <span>B</span>
    <span>I</span>
    <span>U</span>
    <i />
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M7 4.5h9M7 9h9M7 13.5h9M3 4.5h.01M3 9h.01M3 13.5h.01" />
    </svg>
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M7 4.5h9M7 9h9M7 13.5h9M2.6 3.4 3.4 3v3M2.4 10.4c.4-.9 1.8-.7 1.6.2l-1.6 1.6H4.1" />
    </svg>
  </div>
);

/** A copy button, and the tick it turns into. */
export function Copy({ what, go, copied, onCopy }: { what: string; go?: string; copied?: boolean; onCopy?: (person: boolean) => void }) {
  return (
    <button type="button" className={m.icon} data-go={go} data-copied={copied || undefined} aria-label={copied ? "Copied" : `Copy: ${what}`} onClick={(e) => onCopy?.(e.nativeEvent.isTrusted)}>
      {copied ? <DoneIcon /> : <CopyIcon />}
    </button>
  );
}

/** A rewording, with what is new marked in yellow. */
export const Reworded = ({ from, to, plain }: { from: string; to: string; plain?: boolean }) => (
  <p>
    {plain
      ? to
      : changes(from, to).map(({ text, fresh }, i) =>
          fresh ? (
            <span key={i}>
              <mark>{text.trimEnd()}</mark>
              {/\s$/.test(text) && " "}
            </span>
          ) : (
            text
          ),
        )}
  </p>
);

export const Pill = ({ children }: { children: ReactNode }) => <span className={m.pill}>{children}</span>;

const Sign = ({ there }: { there: boolean }) => (
  <svg width="13" height="13" viewBox="0 0 13 13" role="img" aria-label={there ? "Included" : "Missing"} className={m.sign}>
    <circle cx="6.5" cy="6.5" r="6.5" fill={there ? "#cdffcd" : "#ffcdcd"} />
    <path d={there ? "m3.6 7.1 1.6 1.6 4.3-4.3" : "m4.6 4.6 3.8 3.8m0-3.8L4.6 8.4"} fill="none" stroke={there ? "#158f24" : "#a12626"} strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
/** One of the four parts, and whether the review has it. */
export const CoinLine = ({ at, there }: { at: number; there: boolean }) => {
  const [before, name, after] = COIN[at].says;
  return (
    <p className={m.line} data-there={there}>
      <Sign there={there} />
      <span>
        {before}
        <strong>{name}</strong>
        {after}
      </span>
    </p>
  );
};
/** What could be written about, right under what is missing. */
export function Facts({ facts, go, copied, onCopy }: { facts: Fact[]; go?: string; copied?: (i: number) => boolean; onCopy?: (i: number, person: boolean) => void }) {
  return (
    <div className={m.facts}>
      <p>Maven Suggests</p>
      {facts.map(([where, what], i) => (
        <div key={what}>
          <span>{where}</span>
          <span>{what}</span>
          <Copy what={what} go={go && `${go}-${i}`} copied={copied?.(i)} onCopy={(person) => onCopy?.(i, person)} />
        </div>
      ))}
    </div>
  );
}
type ChecksProps = { text: string; bare?: boolean; copied?: (key: string) => boolean; onCopy?: (key: string, text: string, person: boolean) => void };
/** The four parts of a review: the ones it has, then the ones it doesn't. */
export function Checks({ text, bare, copied, onCopy }: ChecksProps) {
  const there = has(text);
  const [yes, no] = [true, false].map((want) => COIN.map((part, at) => ({ ...part, at })).filter(({ is }) => there[is] === want));
  return (
    <>
      {yes.length > 0 && (
        <>
          <p>{no.length ? "Well done, Priya! Our analysis shows that your feedback includes:" : "Your feedback covers all four parts:"}</p>
          <div className={m.lines}>
            {yes.map(({ at }) => (
              <CoinLine key={at} at={at} there />
            ))}
          </div>
        </>
      )}
      {no.length > 0 && (
        <>
          <p>To make the most of this feedback, you can add:</p>
          {no.map(({ at, is, facts }) => (
            <div key={at} className={m.gap}>
              <CoinLine at={at} there={false} />
              {!bare && facts.length > 0 && (
                <Facts facts={facts} go={is} copied={(i) => copied?.(is + i) ?? false} onCopy={(i, person) => onCopy?.(is + i, facts[i][1], person)} />
              )}
            </div>
          ))}
        </>
      )}
    </>
  );
}

/** From direct to diplomatic in five steps. */
export const Slider = ({ children }: { children: ReactNode }) => (
  <>
    <div className={m.ends}>
      <span>Direct</span>
      <span>Diplomatic</span>
    </div>
    <div className={m.slider}>
      <span aria-hidden="true" />
      {children}
    </div>
  </>
);

/** Where the manager is, and what is being answered. */
export const TitleBar = ({ children, bare }: { children?: ReactNode; bare?: boolean }) => (
  <div className={m.bar}>
    <BirdHead />
    <p>
      <strong>Maven</strong>
      {!bare && <span>· {ASKS}</span>}
    </p>
    {children}
  </div>
);
