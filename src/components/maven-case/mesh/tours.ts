import type { Hand, Tour } from "./hand";
import type { Review } from "./review";
import { BETTER, FIRST, ROUGH } from "./sample";

// What the pointer shows in each demo: the same things its words ask you to try.

const answered = async (hand: Hand, review: Review) => {
  while (review.now().working !== null) await hand.wait(120);
};
const drafts = (hand: Hand, review: Review, text: string) => hand.type("draft", review.now().draft, text, (next) => review.write("draft", next));

/** The Summary: everything at once, from what is missing to the review. */
export const everything =
  (review: Review): Tour =>
  async (hand) => {
    await hand.press("impact-0");
    await hand.wait(300);
    await drafts(hand, review, BETTER);
    await hand.press("analyze");
    await answered(hand, review);
    await hand.wait(1300);
    await hand.press("rephrase");
    await answered(hand, review);
    await hand.wait(1700);
    await hand.press("tone");
    await hand.pull("slider", [2, 3], 4, review.tone);
    await hand.press("apply");
    await answered(hand, review);
    await hand.wait(1500);
    await hand.press("use");
    await hand.wait(1400);
  };

/** Before there is a draft: type, meet Maven, stop for a moment, and it asks. */
export const suggesting =
  (review: Review): Tour =>
  async (hand) => {
    await hand.press("note-2");
    await hand.type("comments", "", FIRST, (next) => review.write("comments", next));
    await hand.wait(900);
    await hand.press("met");
    while (review.now().nudge !== "asking") await hand.wait(150);
    await hand.wait(900);
    await hand.press("bird");
    await answered(hand, review);
    await hand.wait(2200);
  };

export const checking =
  (review: Review): Tour =>
  async (hand) => {
    await hand.press("impact-0");
    await drafts(hand, review, ROUGH.replace("Good work overall.", "30-day activation rose from 32% to 41%."));
    await hand.wait(500);
    await hand.press("next-0");
    await drafts(hand, review, BETTER);
    await hand.press("analyze");
    await answered(hand, review);
    await hand.wait(2200);
  };

export const rephrasing =
  (review: Review): Tour =>
  async (hand) => {
    await hand.press("answer");
    await drafts(hand, review, ROUGH.replace("made decisions quickly", "made decisions quickly and clearly").replace("Good work", "Strong work"));
    await hand.press("use");
    await hand.wait(1300);
    await hand.press("undo");
    await hand.wait(900);
    await hand.press("bird");
    await hand.wait(500);
    await hand.press("rephrase");
    await answered(hand, review);
    await hand.wait(2000);
  };

export const toning =
  (review: Review): Tour =>
  async (hand) => {
    await hand.pull("slider", [2, 1], 4, review.tone);
    await hand.press("apply");
    await answered(hand, review);
    await hand.wait(1700);
    await hand.press("tone");
    await hand.pull("slider", [2, 3, 4], 4, review.tone);
    await hand.press("apply");
    await answered(hand, review);
    await hand.wait(2200);
  };

export const recommending: Tour = async (hand) => {
  await hand.press("show-1");
  await hand.wait(1500);
  await hand.press("show-2");
  await hand.wait(1500);
  await hand.press("team");
  await hand.wait(1600);
  await hand.press("show-1");
  await hand.wait(1600);
};

export const asking: Tour = async (hand) => {
  await hand.press("yes");
  await hand.to("again", 1700);
  await hand.press("again");
  await hand.wait(500);
  await hand.press("wish-2");
  await hand.to("yes", 900);
  await hand.press("yes");
  await hand.to("again", 1600);
};
