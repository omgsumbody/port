import s from "@/components/case-study/case.module.css";
import { q, type Gap } from "@/components/case-study/pieces";
import Row from "@/components/case-study/Row";
import type { Review } from "./customers";
import { Picture } from "./pictures";
import r from "./review-settings.module.css";

type Props = {
  name: string;
  list: Review[];
  /** The tile's, in 940ths of a wide one. */
  height: number;
  gap?: Gap;
};

/** What customers wrote, as it was published, in a row that moves sideways. */
export default function Reviews({ name, list, height, gap }: Props) {
  return (
    <Row
      name={name}
      gap={gap}
      each={700}
      slides={list.map(({ picture, title, stars, who, says }, i) => ({
        show: (
          <div className={`${s.tile} ${r.review}`} style={{ height: q(height) }}>
            <Picture name={picture} alt={`“${title}”, ${stars} of 5 stars, ${who}: ${says}`} />
          </div>
        ),
        say: `${i + 1} of ${list.length}`,
      }))}
    />
  );
}
