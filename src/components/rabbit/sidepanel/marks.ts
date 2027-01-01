import { COLORS, LAYERS, RADII, SHADOWS, SIZES, SPACING, TYPE } from "./tokens";

/*
 * Where each token is to be seen. The names are the ones in data-at, in the panel or, with a number in front, in one of the
 * headers. What is measured gets its number, everything else its name.
 */

type Side = "left" | "right" | "top";
export type Mark = {
  /** Around these. */
  ring?: string[];
  /** Only a piece of it: x, y, width and height, in a drawing 464 wide. */
  piece?: [number, number, number, number];
  /** The lower edge of this. */
  edge?: string;
  /** Inside this, along these sides, so many pixels deep. */
  pad?: [string, string, number];
  /** What lies between two, next to each other or one under the other. */
  gap?: [string, string, "x" | "y"];
  /** How wide or how high this is. */
  wide?: string;
  high?: string;
  /** What lies outside of the panel. */
  margin?: "top" | "right";
  /** Only the tag, nothing drawn. */
  bare?: boolean;
  says: string;
  side?: Side;
};
export type View = {
  scene: "panel" | "headers" | "windows";
  mark?: Mark;
  /** The scrim is there. */
  dim?: boolean;
  /** The numbers of the anatomy are there. */
  numbers?: boolean;
  hover?: string;
  focus?: string;
  /** The first header has no title, or an avatar. */
  first?: "empty" | "avatar";
  /** The use cases, or the rule that is broken and put right. */
  windows?: "uses" | number;
};

const of = (names: string | string[]) => ([] as string[]).concat(names);
const where: Record<string, Omit<View, "scene" | "mark"> & Omit<Mark, "says">> = {
  bg: { ring: of("panel"), side: "top" },
  "scrim-bg": { dim: true, margin: "top", bare: true },
  "outline-focus": { focus: "Tracking", ring: of("item Tracking") },
  "header-bg": { ring: of("head"), side: "top" },
  "header-eyebrow-fg": { ring: of("eyebrow") },
  "header-compact-icon-fg": { ring: of("more"), side: "left" },
  "header-icon-fg": { ring: ["0 previous", "0 next", "0 more"], side: "left" },
  "header-onscroll-border": { edge: "3 header" },
  "breadcrumb-fg": { ring: ["4 separator 1", "4 separator 2"], side: "top" },
  "breadcrumb-link-fg": { ring: ["4 crumb 1", "4 crumb 2"], side: "top" },
  "breadcrumb-current-fg": { ring: of("4 crumb 3") },
  "title-fg": { ring: of("0 title") },
  "title-placeholder-fg": { ring: of("0 title"), first: "empty" },
  "title-bg-hover": { ring: of("1 field"), side: "top" },
  "title-border-hover": { ring: of("1 field"), side: "top" },
  "title-border-focus": { ring: of("2 field"), side: "top" },
  "title-avatar-bg": { ring: of("0 avatar"), first: "avatar", side: "top" },
  "title-avatar-fg": { ring: of("0 avatar"), first: "avatar", side: "top" },
  "body-bg": { ring: of("ground"), side: "top" },
  "scrollbar-bg": { ring: of("thumb"), side: "left" },
  "rail-item-bg-selected": { ring: of("item Overview") },
  "rail-item-fg-selected": { ring: of("icon Overview") },
  "rail-item-icon-fg-hover": { ring: of("icon Additional Info"), hover: "Additional Info" },
  "badge-bg": { ring: of("badge") },
  "badge-fg": { ring: of("badge") },
  "card-bg": { ring: of("card Overview"), side: "top" },
  "card-header-border": { edge: "head of Overview" },
  "label-fg": { ring: of("label Parent") },
  "link-fg": { ring: of("link"), side: "left" },
  "field-border": { edge: "value Parent" },
  "field-fg-success": { ring: of("text Status") },
  "field-fg-danger": { ring: of("score"), side: "top" },
  "field-goal-fg": { ring: of("goal"), side: "top" },
  "score-bg": { ring: of("value Goal Quality"), side: "left" },
  "score-track-bg": { ring: of("value Goal Quality"), side: "left" },
  "progress-bg": { ring: of("fill"), side: "top" },
  "progress-track-bg": { ring: of("bar"), side: "top" },
  "progress-knob-bg": { ring: of("knob"), side: "top" },
  "progress-knob-bg-hover": { ring: of("knob"), side: "top", hover: "knob" },
  "progress-knob-fg": { ring: of("knob"), side: "top" },
  "chart-line-border": { ring: of("chart"), piece: [74, 58, 372, 130], side: "top" },
  "chart-area-bg": { ring: of("chart"), piece: [335, 62, 106, 121], side: "left" },
  "chart-axis-border": { ring: of("chart"), piece: [76, 10, 6, 173], side: "right" },
  "chart-row-border": { ring: of("chart"), piece: [79, 97, 362, 7], side: "top" },
  "chart-column-border": { ring: of("chart"), piece: [230, 10, 7, 173], side: "right" },
  "choice-fg": { ring: of("not picked"), side: "top" },
  "choice-fg-selected": { ring: of("picked"), side: "top" },
  "chip-bg": { ring: of("tag Sprint 1"), side: "top" },

  "title-lg": { ring: of("0 title") },
  "title-md": { ring: of("4 title") },
  "title-sm": { ring: of("3 title") },
  "body-md": { ring: ["text Achieved Revenue", "title"] },
  "label-sm": { ring: ["label Parent", "eyebrow"] },
  "label-sm-strong": { ring: of("badge") },

  "margin-top": { margin: "top" },
  "margin-right": { margin: "right" },
  gap: { gap: ["menu", "cards", "x"] },
  "header-padding-top": { pad: ["head", "top", 8] },
  "header-compact-padding-x": { pad: ["head", "left right", 12] },
  "header-compact-padding-bottom": { pad: ["head", "bottom", 12] },
  "header-padding-x": { pad: ["0 header", "left right", 24] },
  "header-padding-bottom": { pad: ["0 header", "bottom", 8] },
  "header-gap": { edge: "0 top" },
  "header-action-gap": { gap: ["0 field", "0 more", "x"] },
  "header-nav-gap": { gap: ["0 previous", "0 next", "x"] },
  "title-padding-x": { pad: ["1 field", "left right", 8] },
  "title-avatar-gap": { gap: ["0 avatar", "0 title", "x"], first: "avatar" },
  "card-padding": { pad: ["body of Overview", "left right top bottom", 20] },
  "card-gap": { gap: ["value Parent", "label Achieved Revenue", "y"] },
  "field-gap": { gap: ["value Parent", "value Timeline", "x"] },
  "block-gap": { gap: ["bar", "amount", "x"] },

  "radius-top": { ring: of("panel"), side: "top" },
  "body-radius": { ring: of("ground"), side: "top" },
  "card-radius": { ring: of("card Overview"), side: "top" },
  "title-radius": { ring: of("1 field"), side: "top" },
  "title-avatar-radius": { ring: of("0 avatar"), first: "avatar", side: "top" },

  shadow: { ring: of("panel"), side: "top" },
  "header-onscroll-shadow": { ring: of("3 header"), side: "top" },
  "chip-shadow": { ring: of("tag Sprint 1"), side: "top" },

  width: { wide: "panel" },
  "header-height": { high: "0 header" },
  "header-onscroll-height": { high: "3 header" },
  "header-extended-height": { high: "4 header" },
  "header-eyebrow-height": { high: "0 top" },
  "header-action-size": { ring: of("0 more"), side: "left" },
  "header-back-size": { ring: of("4 back") },
  "header-nav-size": { ring: of("0 next"), side: "left" },
  "title-height": { high: "0 field" },
  "title-extended-height": { high: "4 field" },
  "title-onscroll-height": { high: "3 field" },
  "title-avatar-size": { ring: of("0 avatar"), first: "avatar", side: "top" },
  "title-border-width-focus": { ring: of("2 field"), side: "top" },
  "rail-item-size": { ring: of("item Overview") },
  "card-header-height": { high: "head of Overview" },
  "field-width": { wide: "value Achieved Revenue" },
  "field-height": { high: "value Achieved Revenue" },
  "progress-knob-size": { ring: of("knob"), side: "top" },

  "scrim-z": { dim: true, margin: "top", bare: true },
  z: { dim: true, ring: of("panel"), side: "top" },
  "header-z": { ring: of("3 header"), side: "top" },
};

const number = (value: string) => value.replace("px", "");
const says: [names: string, says: string][] = [
  ...COLORS.map(([name]): [string, string] => [name, name]),
  ...SHADOWS.map(([name]): [string, string] => [name, name]),
  ...TYPE.map(({ name }): [string, string] => [name, name]),
  ...[...SPACING, ...RADII, ...SIZES, ...LAYERS].map(([name, value]): [string, string] => [name, number(value)]),
];

/** What the right side shows while something is read: a part of the page, or one of its rows. */
export const VIEWS: Record<string, View> = {
  overview: { scene: "panel", dim: true, numbers: true },
  Sidepanel: { scene: "panel" },
  SidepanelHeader: { scene: "headers" },
  SidepanelTitle: { scene: "headers", mark: { ring: ["0 field", "3 field", "4 field"], says: "SidepanelTitle", side: "top" } },
  "use-cases": { scene: "windows", windows: "uses" },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`rule ${i}`, { scene: "windows", windows: i } as View])),
  ...Object.fromEntries(
    says.map(([name, text]) => {
      const { dim, hover, focus, first, ...mark } = where[name];
      const names = JSON.stringify(mark);
      return [name, { scene: /"\d /.test(names) ? "headers" : "panel", dim, hover, focus, first, mark: { ...mark, says: text } } as View];
    }),
  ),
};
export const REST: View = { scene: "panel" };
