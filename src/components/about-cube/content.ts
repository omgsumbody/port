// What About says about the work and about lately. The story is in AboutPage.tsx, because its lines are broken by hand there.

export const PORTRAIT = "/about-cube/portrait.webp";

export const JOBS = [
  { company: "Mesh.ai", role: "Lead Product Designer", years: "2022 – now", logo: "/about-cube/logos/mesh.webp" },
  { company: "Hypersonix.ai", role: "Senior Product Designer", years: "2020 – 2022", logo: "/about-cube/logos/hypersonix.webp" },
  { company: "Zealth", note: "exited to Findem.ai", role: "Product Designer", years: "2018 – 2020", logo: "/about-cube/logos/zealth.webp" },
  { company: "Nearbuy.com", role: "Graphic Designer", years: "2017 – 2018", logo: "/about-cube/logos/nearbuy.webp" },
  { company: "Lincode Labs", role: "Frontend Dev", years: "2017 – 2018", logo: "/about-cube/logos/lincodelabs.webp" },
];

// Fill in what is in [brackets]. A cover is anything that CSS can paint: a plain colour until there is a picture, then url(…) center / cover.
export const LATELY = [
  { doing: "Listening to", what: "[Song title]", more: " by [Artist].", cover: "linear-gradient(135deg, #f87a50, #d8421e)" },
  { doing: "Playing", what: "Overwatch", more: ", mostly [Hero].", cover: "#1b2330" },
  { doing: "Reading", what: "[Book title]", more: ", up to page [212].", cover: "linear-gradient(90deg, #c97a10 9%, #fba531 9%)" },
];
