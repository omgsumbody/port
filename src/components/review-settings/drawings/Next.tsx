import s from "@/components/case-study/case.module.css";
import { p } from "@/components/case-study/pieces";
import d from "./drawings.module.css";

/** One sentence, and the draft it makes. */
export function Ask() {
  return (
    <div className={d.next}>
      <p className={d.said}>
        I need to run a 360 performance review for the entire Engineering department starting next Monday, using our standard 5-point scale.
      </p>
      <div className={d.answer} style={{ width: p(372) }}>
        <p className={s.small}>Draft ready for review</p>
        <b>Engineering 360 review</b>
        <dl className={s.small}>
          {[
            ["Participants", "Engineering · all members"],
            ["Starts", "Next Monday"],
            ["Rating scale", "Standard 5-point"],
          ].map(([name, says]) => (
            <div key={name} className="contents">
              <dt>{name}</dt>
              <dd>{says}</dd>
            </div>
          ))}
        </dl>
        <span className={d.press}>Review draft</span>
      </div>
    </div>
  );
}

/** One sentence, and the change it makes. */
export function Change() {
  return (
    <div className={d.next}>
      <p className={d.search}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true">
          <path d="M16.5 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5 21 21" />
        </svg>
        Update the Q4 review cycle to hide peers’ feedback names from their managers.
      </p>
      <div className={d.answer}>
        <p className={s.small}>1 change to apply</p>
        <b>Q4 review cycle · Visibility</b>
        <p className={s.small}>
          Peer feedback names: <s>Visible to managers</s> → Hidden from managers
        </p>
        <span className={d.press}>Apply</span>
      </div>
    </div>
  );
}
