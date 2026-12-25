import { V1, V2 } from "./numbers";
import { divide, type Place } from "./treemap";

// Which drawing of minis.tsx stands for a component: by its name in 2025, one after the other in 2026.
const KINDS_1: [RegExp, string][] = [
  [/^Button \/ Collapse/, "collapse"], [/^Button \/ RowOverflow/, "more"], [/^(Button|RTF \/ Button)/, "button"], [/^Tooltip/, "tip"], [/^(Dropdown Menu|List \/ Actions)/, "menu"],
  [/^Dropdown/, "select"], [/^Avatar Group/, "group"], [/^Avatar/, "avatar"], [/^Check/, "check"], [/^Tags/, "tag"], [/^Tab/, "tabs"], [/^(Caption|Label|Date Format)/, "caption"], [/^Radio/, "radio"],
  [/^Search/, "search"], [/^Chips/, "chip"], [/^Switch/, "switch"], [/^List/, "item"], [/^Input (People|Tags|\/ Multi)/, "people"], [/^Input Textarea/, "textarea"], [/^Input/, "field"], [/^Breadcrumb/, "crumbs"],
  [/^RTF/, "rich"], [/^Card \/ Numeric/, "kpi"], [/^Card \/ Analytics/, "chart"], [/^Card/, "card"], [/^Progress Bar \/ Slider/, "slider"], [/^(Progress|Timeline \/ Progress line)/, "progress"],
  [/^Table/, "head"], [/^Sidepanel/, "drawer"], [/^Page Header/, "header"], [/^Toast/, "toast"], [/^Date Picker \/ Pill/, "datepill"], [/^Date/, "date"], [/^Accordion/, "accordion"], [/^Timeline/, "time"],
  [/^Pagination/, "pages"], [/^Pie/, "pie"], [/^Nav/, "nav"], [/^Graph/, "toggle"], [/^Bottomsheet/, "sheet"],
];
const KINDS_2 =
  "row button field select filters head avatar chip kpi item check review tip form header tag shell menu switch people search rich data tabs drawer chart radio actions goal date time progress sheet dash toast feedback crumbs accordion group copilot nav empty setup pages settings banner node".split(" ");

export type Block = Place & { name: string; kind: string; says: string };

/** All components of a year on one surface. Every one of them gets as much of it as it has instances in use. The last corner can be left free. */
export function lay(year: 2025 | 2026, wide: number, high: number, shape = 1.42, free = 0): Block[] {
  const library = year === 2025 ? V1 : V2;
  const places = divide([...library.map(([, uses]) => uses), ...(free ? [free] : [])], wide, high, shape);
  return library.map(([name, uses, teams, files], i) => ({
    ...places[i],
    name,
    kind: year === 2025 ? KINDS_1.find(([is]) => is.test(name))![1] : KINDS_2[i],
    says: `${uses.toLocaleString("en-US")} ${uses === 1 ? "instance" : "instances"} in use, by ${teams} ${teams === 1 ? "team" : "teams"} in ${files} ${files === 1 ? "file" : "files"}`,
  }));
}
