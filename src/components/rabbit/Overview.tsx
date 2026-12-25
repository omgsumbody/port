import s from "@/components/case-study/case.module.css";
import { Facts, Part, Text } from "@/components/case-study/pieces";
import Board from "./play/Board";

export default function Overview() {
  return (
    <Part id="overview">
      <Board />
      <Text>
        <h1>Rabbit</h1>
        <p className={s.none}>
          Mesh’s design system: one library of components, styles and tokens that every screen is built from. I named it for fast, rapid
          reproduction.
        </p>
      </Text>
      <Facts
        numbers
        gap="two"
        rows={[
          ["79 to 47", "components in use, from 2025 to 2026, for nearly as many instances on the screens"],
          ["4.30% to 2.78%", "detachment rate: how often a designer cuts a copy loose because it doesn’t fit. It is down by 35.4%"],
          ["341", "fewer detachments in 2026 than there would have been at the rate of 2025"],
          ["31 of 47", "components are used by all seven teams. In 2025 it was none of them"],
        ]}
      />
      <Facts
        gap="two"
        rows={[
          ["Role", "Lead product designer. I created it, documented it and maintain it"],
          ["Since", "August 2022"],
          ["Used in", "Reviews, Goals, Develop and Feedback"],
          ["Used by", "19 people: seven designers and twelve frontend engineers"],
          ["Built in", "Figma, and Storybook for the engineers"],
          ["Numbers", "Figma’s library analytics, 52 weeks of 2025 and 52 weeks of 2026"],
        ]}
      />
    </Part>
  );
}
