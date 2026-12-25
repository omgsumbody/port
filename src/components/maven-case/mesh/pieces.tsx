import type { ReactNode } from "react";
import { cx } from "@/components/case-study/pieces";
import { Bars, FINISHED } from "./Analytics";
import c from "../maven.module.css";
import a from "./analytics.module.css";
import { AnalyzeIcon, Bird, BirdHead, CoinLine, Copy, DownIcon, Facts, InfoIcon, Mark, Pill, Rainbow, Reworded, RephraseIcon, ShutIcon, Slider, ToneIcon, UpIcon } from "./bits";
import m from "./mesh.module.css";
import k from "./pieces.module.css";
import { COIN, FIRST, NOTES } from "./sample";

// Small pieces of Mesh's interface, 360 wide: enough to see one thing. The screens they come from are in Review and Analytics.

export const SHORT = "This quarter, Harshal led the onboarding project and kept the team moving.";

/** A piece of Maven's side of the window. */
export const Panel = ({ children, ring }: { children: ReactNode; ring?: boolean }) => <div className={cx(k.panel, ring && k.ring)}>{children}</div>;

type FieldProps = { children?: ReactNode; hint?: string; tall?: number; corner?: ReactNode; round?: "spins" | "sweeps"; caret?: boolean };
/** Where the review is written. */
export const Field = ({ children, hint, tall = 116, corner, round, caret }: FieldProps) => (
  <div className={k.field} data-round={round} style={{ minHeight: tall }}>
    {round && <i aria-hidden="true" />}
    <div>
      {children}
      {caret && <span className={k.caret} />}
      {hint && <span className={k.hint}>{hint}</span>}
      {corner && <div className={k.corner}>{corner}</div>}
    </div>
  </div>
);
type ButtonProps = { says?: string; off?: boolean; asks?: boolean; waits?: boolean };
export const BirdButton = ({ says, off, asks, waits }: ButtonProps) => (
  <div className={cx(asks && m.corner, k.still)} data-asks={asks || undefined}>
    <span className={m.bird} aria-disabled={off}>
      <Bird />
      {says}
      {waits && <i />}
    </span>
  </div>
);
export const NextGoal = () => <span className={cx(m.outlined, k.nextgoal)}>Next Goal</span>;
export const Link = ({ children, off }: { children: ReactNode; off?: boolean }) => (
  <span className={m.link} style={off ? { color: "var(--pale)" } : undefined}>
    {children}
  </span>
);
export const Main = ({ children, off }: { children: ReactNode; off?: boolean }) => (
  <span className={cx(m.main, k.main)} data-off={off || undefined}>
    {children}
  </span>
);
export const Between = ({ children }: { children: ReactNode }) => <div className={k.between}>{children}</div>;

/** What Maven says when it rewords something, and what can be done with it. */
export const Answer = ({ title = "Here is your draft", pill, over, plain, does, copy = true, down }: { title?: string; pill?: string; over?: string; plain?: boolean; does?: ReactNode; copy?: boolean; down?: boolean }) => (
  <div className={m.answer}>
    {over && <p className={m.small}>{over}</p>}
    <div className={m.heads}>
      {title}
      {pill && <Pill>{pill}</Pill>}
    </div>
    <Reworded from={FIRST} to={SHORT} plain={plain} />
    <div className={cx(m.after, k.after)}>
      {does}
      <span className={m.icon}>
        <UpIcon />
      </span>
      <span className={m.icon} data-down={down || undefined}>
        <DownIcon />
      </span>
      {copy && <Copy what="this draft" />}
    </div>
  </div>
);

/** The four parts. The first `there` of them are in the review, and `facts` says what the others could be about. */
export const Parts = ({ from = 0, to = 4, there = 2, facts }: { from?: number; to?: number; there?: number; facts?: boolean }) => (
  <div className={m.lines}>
    {COIN.slice(from, to).map(({ is, facts: list }, i) => (
      <div key={is} className={m.gap}>
        <CoinLine at={from + i} there={from + i < there} />
        {list.length > 0 && facts !== undefined && (
          <div className={k.unfolds} data-on={facts || undefined}>
            <div>
              <Facts facts={list} />
            </div>
          </div>
        )}
      </div>
    ))}
  </div>
);

export const Notes = ({ count = 5 }: { count?: number }) => (
  <div className={k.card}>
    <div className={k.head}>
      <Mark />
      Maven Suggests
      <InfoIcon />
    </div>
    <Rainbow />
    <ul className={cx(m.notes, k.notes)}>
      {NOTES.slice(0, count).map(([where, what]) => (
        <li key={where}>
          <p>
            <strong>{where}</strong> {what}
          </p>
          <Copy what={what} />
        </li>
      ))}
    </ul>
  </div>
);

export const Behind = () => (
  <div className={cx(k.card, k.tip)}>
    <BirdHead />
    <div>
      <strong>Three teams are behind</strong>
      <p>Remind their managers before Friday.</p>
      <Link>Show me</Link>
    </div>
  </div>
);
export const Finished = () => (
  <div className={cx(k.sheet, a.few)}>
    <strong>Reviews finished, by team</strong>
    <Bars bars={FINISHED.slice(2)} />
  </div>
);

type ToneProps = { at: number; name?: string; names?: string[]; moves?: true | "home" };
/** The slider for the tone. */
export const Tone = ({ at, name, names, moves }: ToneProps) => (
  <div className={k.tone}>
    <Slider>
      <i className={k.handle} data-moves={moves} style={{ transform: `translateX(${at * 60.75}px)` }} />
    </Slider>
    {names ? (
      <p className={k.names}>
        {names.map((one) => (
          <span key={one}>{one}</span>
        ))}
      </p>
    ) : (
      <p className={cx(m.name, moves === true && k.changes)} data-on={name || moves === true ? "" : undefined}>
        {moves === true ? ["Direct", "Very direct", "Direct", "Diplomatic"].map((one, i) => <span key={i}>{one}</span>) : name}
      </p>
    )}
    <div className={m.choose}>
      <Link>Cancel</Link>
      <span className={m.outlined}>Apply</span>
    </div>
  </div>
);

export const Meet = () => (
  <div className={cx(m.says, m.meet, k.still)}>
    <div>
      <strong>Meet Maven</strong>
      <ShutIcon />
    </div>
    <p>You can rephrase, adjust tonality and analyze your written review. Your review will never change unless you edit it.</p>
    <span>Got it</span>
  </div>
);
export const Asks = ({ children }: { children: ReactNode }) => <p className={cx(m.says, k.asks, k.still)}>{children}</p>;
export const Reasons = () => (
  <>
    <p>What was wrong?</p>
    <div className={m.reasons}>
      {["Wrong tone", "Not correct", "Something else"].map((reason) => (
        <button key={reason} type="button">
          {reason}
        </button>
      ))}
    </div>
  </>
);

export const Ai = () => (
  <div className={k.ai}>
    <strong>Made by AI</strong>
    <span>Everything else</span>
  </div>
);
export const Tools = ({ boxed }: { boxed?: boolean }) => (
  <div className={cx(c.actions, boxed && k.boxed)}>
    <Link>
      {boxed && <ToneIcon />}
      {boxed ? "Tone" : "Change Tone"}
    </Link>
    <Link>
      {boxed && <RephraseIcon />}
      Rephrase
    </Link>
    <Link>
      {boxed && <AnalyzeIcon />}
      Analyze
    </Link>
    <Main>Use This</Main>
  </div>
);

/** Boxes that say what stands where. */
export const Layout = ({ rows }: { rows: [string, number][][] }) => (
  <div className={k.layout}>
    {rows.map((row, i) => (
      <div key={i}>
        {row.map(([name, wide]) => (
          <span key={name} data-maven={name === "Maven" || undefined} style={{ flexGrow: wide }}>
            {name}
          </span>
        ))}
      </div>
    ))}
  </div>
);
