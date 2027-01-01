"use client";

import { useSyncExternalStore } from "react";

const words = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5;
const ago = (date: string) => {
  const days = day(new Date(date)) - day(new Date());
  return days > -7 ? words.format(days, "day") : days > -60 ? words.format(Math.round(days / 7), "week") : words.format(Math.round(days / 30), "month");
};
const never = () => () => {};

/** How long ago a day was, for whoever is reading. It depends on when and where that is, so the server leaves it open. */
export default function Ago({ date }: { date: string }) {
  const text = useSyncExternalStore(never, () => ago(date), () => "\u00a0");
  return <time dateTime={date}>{text}</time>;
}
