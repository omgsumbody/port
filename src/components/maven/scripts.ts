import { SAMPLE } from "@/components/maven/content";
import type { Script } from "@/components/maven/FlowSection";

// The three tours. Each step calls the same api a visitor's clicks do; note(i) moves the
// commentary under the prototype to the decision behind what is on screen.

const lastOf = (type: string) => (blocks: { id: number; type: string }[]) => [...blocks].reverse().find((b) => b.type === type);

/** Select a response, copy it, select the draft, paste. The manager moves the words, never Maven. */
async function copyIntoDraft(t: Parameters<Script>[0], type: "rephrase" | "tone") {
  const b = lastOf(type)(t.get().blocks);
  if (!b) return;
  await t.move(`text-${b.id}`, { x: 8, y: 10 });
  t.api.setVisual({ selectedBlock: b.id });
  await t.wait(650);
  await t.click(`copy-${b.id}`, () => t.api.copy(b.id));
  await t.wait(500);
  await t.click("draft", () => t.api.setVisual({ selectedBlock: null, draftSelected: true }), { x: 220, y: 60 });
  await t.wait(600);
  const text = t.get().blocks.find((x) => x.id === b.id)?.text ?? "";
  t.api.setDraft(text);
  await t.wait(900);
}

export const rephraseTour: Script = async (t) => {
  await t.click("comments", undefined, { x: 120, y: 40 });
  await t.type(
    (text) => {
      t.api.setComments(text);
      if (text.length === 15) t.note(1);
    },
    "",
    SAMPLE.rough,
  );
  await t.wait(700);
  await t.click("bird", () => t.api.open());
  t.note(2);
  await t.until((s) => !s.loading && s.blocks.length > 0);
  await t.wait(700);
  t.note(3);
  await t.wait(2200);
  await t.click("rephrase", () => t.api.rephrase());
  t.note(4);
  await t.until((s) => !s.loading);
  t.note(5);
  await t.wait(2400);
  t.note(6);
  await copyIntoDraft(t, "rephrase");
  await t.click("use", () => t.api.useThis());
  t.note(7);
  await t.wait(2000);
};

export const toneTour: Script = async (t) => {
  await t.move("bird");
  await t.wait(1400);
  await t.click("bird", () => t.api.open());
  await t.wait(1300);
  await t.click("tone", () => t.api.togglePopover());
  t.note(1);
  await t.wait(1500);
  // Drag the thumb from "as written" one stop towards diplomatic.
  const stop = (i: number) => ({ x: 11.5 + i * 60.75, y: 12 });
  await t.move("slider", stop(2));
  t.note(2);
  await t.wait(400);
  await t.move("slider", stop(3));
  t.api.setTone(3);
  await t.wait(1300);
  await t.click("apply", () => t.api.applyTone());
  t.note(3);
  await t.until((s) => !s.loading);
  t.note(4);
  await t.wait(2400);
  t.note(5);
  await copyIntoDraft(t, "tone");
  await t.click("use", () => t.api.useThis());
  await t.wait(2000);
};

export const analyzeTour: Script = async (t) => {
  await t.wait(2400);
  t.note(1);
  await t.click("draft", undefined, { x: 470, y: 50 });
  await t.type((text) => t.api.setDraft(text), SAMPLE.rough, SAMPLE.addition, 50);
  t.note(2);
  await t.wait(1600);
  await t.click("analyze", () => t.api.analyze());
  await t.until((s) => !s.loading);
  t.note(3);
  await t.wait(2600);
  await t.click("use", () => t.api.useThis());
  t.note(4);
  await t.wait(2200);
};
