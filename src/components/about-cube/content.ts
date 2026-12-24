// What About says about the work and about lately. The story is in AboutPage.tsx, because its lines are broken by hand there.

export const PORTRAIT = "/about-cube/portrait.webp";

export const JOBS = [
  { company: "Mesh.ai", role: "Lead Product Designer", years: "2022 – now", logo: "/about-cube/logos/mesh.webp" },
  { company: "Hypersonix.ai", role: "Senior Product Designer", years: "2020 – 2022", logo: "/about-cube/logos/hypersonix.webp" },
  { company: "Zealth", note: "exited to Findem.ai", role: "Product Designer", years: "2018 – 2020", logo: "/about-cube/logos/zealth.webp" },
  { company: "Nearbuy.com", role: "Graphic Designer", years: "2017 – 2018", logo: "/about-cube/logos/nearbuy.webp" },
  { company: "Lincode Labs", role: "Frontend Dev", years: "2017 – 2018", logo: "/about-cube/logos/lincodelabs.webp" },
];

type Line = {
  doing: string;
  what: string;
  more: string;
  cover?: string;
  shape?: number; // the cover's width divided by its height, if it isn't square
  song?: string; // from Spotify instead of a cover: Share, Embed track, and the address in what it gives you, up to the question mark
};
export const LATELY: Line[] = [
  { doing: "Listening to", what: "ATM", more: " by Don Toliver, mostly.", song: "https://open.spotify.com/embed/track/0FrESd7LNffZyGZ37VuSmH" },
  { doing: "Playing", what: "Pokémon Unbound", more: ".", cover: "/about-cube/covers/pokemon-unbound.webp" },
  { doing: "Reading", what: "Creative Selection", more: " by Ken Kocienda, page 60-ish.", cover: "/about-cube/covers/creative-selection.webp", shape: 0.658 },
];
