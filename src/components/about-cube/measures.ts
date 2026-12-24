/*
 * What the page (AboutPage.tsx, about.module.css) and the cube (flow.ts) have to agree on, in ems of the text (home-cube/units.ts).
 *
 * The text is one column in the middle of the window. The cube's word stands at the column's left edge and sticks out of it,
 * and what is beside it moves over to the right by as much: so every row has the same margin on both sides.
 */

export const WIDE = 32.5; // the column
export const WORD = 9.6; // the square the word stands in: six lines
export const HEAD = 13.2; // and how far down its top is
export const PUSH = 6.1; // how far it sticks out

/*
 * On a phone there is no room for text beside it. There the word is as wide as the screen and stands still, and the text comes
 * up over it. Between two parts there is a gap, in which the word can be seen again and turns to the next one.
 */
export const BEHIND = { word: 21.4, head: 5.3 };
