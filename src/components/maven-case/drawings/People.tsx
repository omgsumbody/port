import { DARK, LIGHT, many } from "@/components/case-study/Drawing";
import d from "./drawings.module.css";

// Five people were asked. The one being read is dark, and over their head is what they said.
const SAID = [
  // it has to work on the day
  <g key="live">
    <rect x="38" y="12" width="56" height="36" rx="6" fill={DARK} />
    <path d="m58 30 6 6 11-12" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M48 60h.01M66 60h.01M84 60h.01" stroke="#ababab" strokeWidth="10" strokeLinecap="round" />
  </g>,
  // it is why companies buy
  <g key="buy">
    <rect x="46" y="12" width="40" height="50" rx="7" fill="#fff" />
    <path d="m66 23 4.3 8.8 9.7 1.4-7 6.8 1.7 9.6-8.7-4.6-8.7 4.6 1.7-9.6-7-6.8 9.7-1.4z" fill={DARK} />
  </g>,
  // the vague ones come back
  <g key="back">
    <rect x="28" y="12" width="40" height="50" rx="7" fill="#fff" />
    <path d="M37 25h22M37 34h14" stroke={LIGHT} strokeWidth="5" strokeLinecap="round" />
    <path d="M98 26v10a10 10 0 0 1-10 10H54m9-9-9 9 9 9" fill="none" stroke={DARK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </g>,
  // the same words in another order, and something new it doesn't know
  <g key="words" strokeWidth="8" strokeLinecap="round">
    <path d="M28 22h22M66 22h38" stroke="#ababab" />
    <path d="M28 38h38M82 38h22" stroke={DARK} />
    <path d="M28 54h76" stroke="#ababab" strokeWidth="2.4" strokeDasharray=".1 7" />
  </g>,
  // first look, then write
  <g key="look">
    <rect x="40" y="12" width="40" height="50" rx="7" fill="#fff" />
    <path d="M49 25h22M49 34h22M49 43h12" stroke={LIGHT} strokeWidth="5" strokeLinecap="round" />
    <path d="M91 52l9 9M70 42a13 13 0 1 0 26 0 13 13 0 0 0-26 0Z" fill="#ededed" stroke={DARK} strokeWidth="4" strokeLinecap="round" />
  </g>,
];

export default function People({ at }: { at: number }) {
  const [x, bubble] = [52 + at * 104, Math.max(0, Math.min(388, 52 + at * 104 - 66))];
  return (
    <svg viewBox="0 0 520 156" className={d.art}>
      <g className={d.soft} style={{ transform: `translateX(${bubble}px)` }}>
        <rect width="132" height="74" rx="16" fill="#ededed" />
        {SAID.map((said, i) => (
          <g key={i} className={d.with} data-on={i === at || undefined}>
            {said}
          </g>
        ))}
      </g>
      <path className={d.soft} style={{ transform: `translateX(${x}px)` }} d="M-8 73H8L0 84z" fill="#ededed" />
      {many(5, (i) => (
        <g key={i} className={d.soft} fill={i === at ? DARK : LIGHT} transform={`translate(${52 + i * 104} 0)`}>
          <circle cy="106" r="11" />
          <path d="M-24 156v-10a20 20 0 0 1 20-20h8a20 20 0 0 1 20 20v10z" />
        </g>
      ))}
    </svg>
  );
}
