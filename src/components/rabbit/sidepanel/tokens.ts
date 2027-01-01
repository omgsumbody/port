/*
 * The Sidepanel's own tokens, in the order of its tokens.json. The panel on the page is painted with them, and the lists are
 * made of them, so the two can't say different things.
 *
 * Every name begins with "sidepanel-", which is left out here. Then come its value, what it is for, the shared token it comes
 * from, and the one that holds the value. Without those two it belongs to the Sidepanel alone.
 */
export type Token = readonly [name: string, value: string, use: string, from?: string, base?: string];

export const COLORS: Token[] = [
  ["bg", "#ffffff", "The panel and its section menu.", "bg-surface-raised", "neutral-0"],
  ["scrim-bg", "#3238467a", "Behind a modal panel.", "bg-scrim", "neutral-900-a48"],
  ["outline-focus", "#104f95", "Focus ring on every control.", "outline-focus", "blue-800"],
  ["header-bg", "#ffffff", "Header at rest.", "bg-surface-raised", "neutral-0"],
  ["header-eyebrow-fg", "#666666", "The line above the title: record type, owner, period.", "fg-muted", "neutral-600"],
  ["header-compact-icon-fg", "#666666", "The overflow control in Sidepanel’s own header.", "fg-muted", "neutral-600"],
  ["header-icon-fg", "#595e6a", "Back, previous, next and overflow controls in SidepanelHeader.", "fg-icon", "neutral-700"],
  ["header-onscroll-border", "#ebeff3", "Bottom edge of the collapsed header once the content scrolls.", "border-subtle", "neutral-100"],
  ["breadcrumb-fg", "#666666", "Breadcrumb separators and ancestors.", "fg-muted", "neutral-600"],
  ["breadcrumb-link-fg", "#1565bc", "Breadcrumb ancestors that link.", "fg-action", "blue-600"],
  ["breadcrumb-current-fg", "#333333", "The current item in the breadcrumb.", "fg-default", "neutral-800"],
  ["title-fg", "#333333", "Title text.", "fg-default", "neutral-800"],
  ["title-placeholder-fg", "#666666", "Empty title (“Untitled goal”).", "fg-placeholder", "neutral-600"],
  ["title-bg-hover", "#f5f7f9", "Title field under the pointer.", "bg-surface-hover", "neutral-50"],
  ["title-border-hover", "#666666", "Title field under the pointer: shows it is editable.", "border-strong", "neutral-600"],
  ["title-border-focus", "#1565bc", "Title field while editing.", "border-focus", "blue-600"],
  ["title-avatar-bg", "#ebeff3", "An avatar without a picture.", "bg-surface-sunken", "neutral-100"],
  ["title-avatar-fg", "#333333", "The initials in it.", "fg-default", "neutral-800"],
  ["body-bg", "#ebeff3", "The ground under the menu and the cards.", "bg-surface-sunken", "neutral-100"],
  ["scrollbar-bg", "#cccccc", "The thumb beside the cards.", "bg-handle", "neutral-300"],
  ["rail-item-bg-selected", "#e6f1fd", "The section being read.", "bg-selected-subtle", "blue-50"],
  ["rail-item-fg-selected", "#104f95", "Its icon and label.", "fg-selected", "blue-800"],
  ["rail-item-icon-fg-hover", "#125aa9", "A section’s icon under the pointer.", "fg-action-hover", "blue-700"],
  ["badge-bg", "#c62c02", "The count on a section.", "bg-negative-strong", "red-600"],
  ["badge-fg", "#ffffff", "The number in it.", "fg-on-negative", "neutral-0"],
  ["card-bg", "#ffffff", "A card.", "bg-surface-raised", "neutral-0"],
  ["card-header-border", "#cfd7df", "The line under a card’s heading.", "border-default", "neutral-200"],
  ["label-fg", "#666666", "Labels: in the menu, above a value, under the bar, in the chart.", "fg-muted", "neutral-600"],
  ["link-fg", "#1565bc", "Links in a text, and the link that ends a card.", "fg-action", "blue-600"],
  ["field-border", "#999999", "The dotted line under a value.", "border-control-strong", "neutral-500"],
  ["field-fg-success", "#44812f", "A value with the tone success.", "fg-positive", "green-600"],
  ["field-fg-danger", "#c62c02", "A value with the tone danger.", "fg-negative", "red-600"],
  ["field-goal-fg", "#7651bc", "The goal icon before a value.", "fg-goal", "purple-600"],
  ["score-bg", "#fd9b9b", "The filled part of the score ring.", "bg-negative", "red-300"],
  ["score-track-bg", "#cccccc", "The rest of the ring.", "bg-track-strong", "neutral-300"],
  ["progress-bg", "#b1e39f", "The filled part of the progress bar.", "bg-positive", "green-300"],
  ["progress-track-bg", "#cfd7df", "The rest of the bar.", "bg-track", "neutral-200"],
  ["progress-knob-bg", "#1565bc", "The knob on the bar.", "bg-action", "blue-600"],
  ["progress-knob-bg-hover", "#125aa9", "The knob while the bar is under the pointer.", "bg-action-hover", "blue-700"],
  ["progress-knob-fg", "#ffffff", "The arrows on the knob.", "fg-on-action", "neutral-0"],
  ["chart-line-border", "#44812f", "The value line and its dots.", "border-positive", "green-600"],
  ["chart-area-bg", "#dbf2d3", "The area under the line.", "bg-positive-subtle", "green-100"],
  ["chart-axis-border", "#cccccc", "Both axes and the dashed diagonal.", "border-axis", "neutral-300"],
  ["chart-row-border", "#ebeff3", "Horizontal grid lines, one for every 25%.", "border-grid", "neutral-100"],
  ["chart-column-border", "#f5f7f9", "Vertical grid lines, one for every date.", "border-grid-subtle", "neutral-50"],
  ["choice-fg", "#333333", "The ring of an option that is not picked.", "fg-default", "neutral-800"],
  ["choice-fg-selected", "#1565bc", "The ring and dot of the option that is.", "fg-action", "blue-600"],
  ["chip-bg", "#f2f2f2", "A tag.", "bg-muted", "neutral-75"],
];

export const SPACING: Token[] = [
  ["margin-top", "32px", "From the top of the window.", "space-inset-xl", "space-8"],
  ["margin-right", "32px", "From the right edge of the window.", "space-inset-xl", "space-8"],
  ["gap", "4px", "Around and between the header, the menu and the cards.", "space-gap-xs", "space-1"],
  ["header-padding-top", "8px", "Above the eyebrow row, in Sidepanel and in SidepanelHeader (v1: 8).", "space-inset-sm", "space-2"],
  ["header-compact-padding-x", "12px", "Left and right edge of Sidepanel’s own header."],
  ["header-compact-padding-bottom", "12px", "Below the title of Sidepanel’s own header."],
  ["header-padding-x", "24px", "Left and right edge of SidepanelHeader.", "space-inset-lg", "space-6"],
  ["header-padding-bottom", "8px", "Below the title of SidepanelHeader.", "space-inset-sm", "space-2"],
  ["header-gap", "0px", "Between eyebrow and title (v1 stacks them flush).", "space-gap-none", "space-0"],
  ["header-action-gap", "8px", "Between header controls.", "space-gap-sm", "space-2"],
  ["header-nav-gap", "8px", "Between the previous and next chevrons (v1: 8).", "space-gap-sm", "space-2"],
  ["title-padding-x", "8px", "Inside the title field, so text does not touch its hover border.", "space-inset-sm", "space-2"],
  ["title-avatar-gap", "8px", "Avatar to title.", "space-gap-sm", "space-2"],
  ["card-padding", "20px", "Inside a card, on all sides."],
  ["card-gap", "24px", "Between the rows of a card.", "space-gap-lg", "space-6"],
  ["field-gap", "36px", "Between two values side by side."],
  ["block-gap", "12px", "Inside a block: from its label to the text or the options, and from the bar to its amount."],
];

export const RADII: Token[] = [
  ["radius-top", "8px", "Top two corners of the panel; the bottom two are square at the window’s edge.", "radius-container", "radius-2"],
  ["body-radius", "8px", "The ground under the menu and the cards.", "radius-container", "radius-2"],
  ["card-radius", "8px", "The cards, the menu and its items.", "radius-container", "radius-2"],
  ["title-radius", "4px", "Title field hover and focus box.", "radius-control", "radius-1"],
  ["title-avatar-radius", "9999px", "The avatar.", "radius-pill", "radius-full"],
];

export const SHADOWS: Token[] = [
  ["shadow", "0 2px 8px rgba(0, 0, 0, 0.08)", "The panel.", "shadow-overlay", "shadow-2"],
  ["header-onscroll-shadow", "0 1px 2px rgba(50, 56, 70, 0.08)", "With the border, separates the collapsed header from content scrolling under it.", "shadow-raised", "shadow-1"],
  ["chip-shadow", "0 0 1px rgba(0, 0, 0, 0.25)", "A tag.", "shadow-flat", "shadow-0"],
];

export const SIZES: Token[] = [
  ["width", "600px", "The panel. In a window under 632 it gets narrower and keeps its margin."],
  ["header-height", "76px", "SidepanelHeader, v1 “Normal”: eyebrow 24 + title 52."],
  ["header-onscroll-height", "64px", "SidepanelHeader, v1 “On-Scroll”: eyebrow 24 + title 40."],
  ["header-extended-height", "52px", "SidepanelHeader, v1 “Extended w breadcrumb”: breadcrumb 16 + title 36."],
  ["header-eyebrow-height", "24px", "The eyebrow row, in Sidepanel and in SidepanelHeader (v1)."],
  ["header-action-size", "40px", "Overflow (v1 RowOverflow).", "size-control-md", "size-40"],
  ["header-back-size", "32px", "Back button in the extended header (v1).", "size-control-sm", "size-32"],
  ["header-nav-size", "24px", "Previous and next chevrons (v1).", "size-icon-lg", "size-24"],
  ["title-height", "44px", "v1 “Header Input”."],
  ["title-extended-height", "36px", "v1 title row in the extended header."],
  ["title-onscroll-height", "28px", "v1 title row in the collapsed header."],
  ["title-avatar-size", "24px", "The avatar.", "size-avatar-md", "size-24"],
  ["title-border-width-focus", "2px", "The title field’s border while editing.", "border-width-focus", "stroke-2"],
  ["rail-item-size", "80px", "An item of the section menu, 80 × 80."],
  ["card-header-height", "64px", "A card’s heading; it grows when the heading wraps."],
  ["field-width", "136px", "A value at its normal width."],
  ["field-height", "40px", "A value on its line; it grows when the value wraps.", "size-control-md", "size-40"],
  ["progress-knob-size", "28px", "The knob on the bar."],
];

export const LAYERS: Token[] = [
  ["scrim-z", "390", "The scrim, just under the panel.", "z-scrim", "z-390"],
  ["z", "400", "The panel.", "z-overlay", "z-400"],
  ["header-z", "100", "SidepanelHeader stays above content scrolling under it.", "z-sticky", "z-100"],
];

/** The text styles. What is set in them is in `use`. */
export type TextStyle = { name: string; size: number; line: number; weight: 400 | 600; use: string };
export const TYPE: TextStyle[] = [
  { name: "title-lg", size: 20, line: 32, weight: 600, use: "Rabbit “Header 1 Semibold”. SidepanelTitle in the Normal header." },
  { name: "title-md", size: 18, line: 30, weight: 600, use: "Rabbit “Header 2” at semibold. SidepanelTitle in the Extended header." },
  { name: "title-sm", size: 16, line: 24, weight: 600, use: "Rabbit “Header 3 semibold”. SidepanelTitle once the header collapses." },
  { name: "body-md", size: 14, line: 20, weight: 400, use: "Rabbit “Body M-regular”. Titles and values in the panel." },
  { name: "label-sm", size: 12, line: 16, weight: 400, use: "Rabbit “Label Regular”. Eyebrow, breadcrumb, section menu and labels." },
  { name: "label-sm-strong", size: 12, line: 16, weight: 600, use: "Rabbit “Label Semibold”. Current breadcrumb item, the badge and the marked section." },
];

/** All of them as CSS knows them. */
export const PAINT = Object.fromEntries([...COLORS, ...SPACING, ...RADII, ...SHADOWS, ...SIZES, ...LAYERS].map(([name, value]) => [`--sidepanel-${name}`, value]));
