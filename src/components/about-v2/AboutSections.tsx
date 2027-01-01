import { EXPERIENCE, LATELY } from "./about-data";

type Row = { what: string; note?: string; which: string; when: string; picture?: string };

function Table({ id, title, rows }: { id: string; title: string; rows: Row[] }) {
  return (
    <div role="group" aria-labelledby={id}>
      <h2 id={id} className="font-perfectly-nineties text-[1.5em] font-semibold leading-[1.1] text-[#1b2330]">
        {title}
      </h2>
      <ul className="mt-[1.5em] border-t border-[#E0DDD6] leading-[1.35]">
        {rows.map(({ what, note, which, when, picture }) => (
          <li key={what} className="grid grid-cols-[3em_1.12fr_1fr_6em] items-center gap-x-[1.125em] border-b border-[#E0DDD6] py-[1.1875em]">
            {picture ? (
              <img src={picture} alt="" width={48} height={48} className="size-[3em] rounded-[.625em] object-cover" />
            ) : (
              <span aria-hidden className="size-[3em] rounded-[.625em] bg-[#f4f1ea]" />
            )}
            <span className="text-[#1b2330]">
              {what}
              {note && <span className="ml-[.5em] text-[.9375em] text-ashen">({note})</span>}
            </span>
            <span className="line-clamp-2 text-[#3D495A]">{which}</span>
            <span className="text-right text-[.9375em] whitespace-nowrap text-ashen tabular-nums">{when}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AboutExperience() {
  return (
    <Table
      id="experience-title"
      title="Experience"
      rows={EXPERIENCE.map(({ company, note, role, years, logo }) => ({ what: company, note, which: role, when: years, picture: logo }))}
    />
  );
}

export function AboutLately() {
  return <Table id="lately-title" title="Lately" rows={LATELY} />;
}
