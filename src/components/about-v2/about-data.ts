// Content for the About page. Fill in the [bracketed] placeholders; sections read from here.

// The logos are exact copies of the JPEGs in public: the first JPEG that Chrome draws can hold up scrolling for a tenth of a second.
export const EXPERIENCE = [
  { company: "Mesh.ai", role: "Lead Product Designer", years: "2022 – now", logo: "/about-cube/logos/mesh.webp" },
  { company: "Hypersonix.ai", role: "Senior Product Designer", years: "2020 – 2022", logo: "/about-cube/logos/hypersonix.webp" },
  { company: "Zealth", note: "exited to Findem.ai", role: "Product Designer", years: "2018 – 2020", logo: "/about-cube/logos/zealth.webp" },
  { company: "Nearbuy.com", role: "Graphic Designer", years: "2017 – 2018", logo: "/about-cube/logos/nearbuy.webp" },
  { company: "Lincode Labs", role: "Frontend Dev", years: "2017 – 2018", logo: "/about-cube/logos/lincodelabs.webp" },
];

// What goes on lately, in the same table. The last row, this site's own, fills itself in.
export const LATELY: { what: string; which: string; when: string; picture?: string }[] = [
  { what: "Last song", which: "[song], [artist]", when: "[12 min ago]" },
  { what: "Overwatch", which: "[map or hero]", when: "[last night]" },
  { what: "Saved", which: "[a site you liked]", when: "[yesterday]" },
  { what: "Reading", which: "[book]", when: "[page 212]" },
];
