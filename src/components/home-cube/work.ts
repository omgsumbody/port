/*
 * The three case studies on the home page. One with a film opens into a popup that plays it (Popup.tsx), and the case
 * study is one click further on; the others go straight to their page, if they have one yet.
 */

import type { Story } from "@/components/stories/types";

export type Film = {
  src?: string; // without it there is only its first picture, until it has been made
  still: string; // its first picture, shown until it runs
  shows: string; // what can be seen in it, for those who can't
  /** What stands under it. */
  about: {
    logo: { name: string; src: string; width: number; height: number }; // the original, in its own colours
    by: string; // whose words they are, or what this is
    words: string[]; // every other piece is a result, and stands out
    story?: string; // where it has been written about
  };
};
export type Work = {
  name: string;
  href?: string;
  film?: Film;
  /** On a phone it opens as this instead, if it has one. */
  story?: () => Promise<Story>;
};

export const WORK: Work[] = [
  {
    name: "Review Settings",
    href: "/review-settings",
    story: async () => {
      const [{ REVIEW_STORY }, { loadStoryFonts }] = await Promise.all([import("@/components/review-settings/stories/reviewStory"), import("@/components/review-settings/stories/ReviewStoryScene")]);
      loadStoryFonts();
      return REVIEW_STORY;
    },
    film: {
      // Rendered from src/components/review-settings/card-video/ReviewFilm.tsx by scripts/render-video.mjs. Hosted on Cloudinary, the same file as public/review-settings/review-card-v3.mp4.
      src: "https://res.cloudinary.com/des7zr831/video/upload/v1798729316/review-card-v3_hpcbrc.mp4",
      still: "/review-settings/review-card-v3-poster.webp",
      shows:
        "Twelve pages of setup slide together into four. The Review Design page comes prefilled, with a short and a detailed way on. On the Reviewers page one team is set up and copied to two others: 52–64% of large businesses now use Views. Under Elements three settings come ticked and four templates are picked, and where 44% gave up, 11–13% do now. From the Summary the cycle is launched, after 11–14 minutes instead of 18–22. Then the results: 35% faster review cycle creation, 40% lower abandonment, 17% better user feedback and 8% more review cycles created.",
      about: {
        logo: { name: "Groww", src: "/home-cube/logos/groww.webp", width: 484, height: 132 },
        by: "Published by Mesh",
        // Mesh's own words. Only "led to" is added, since their last sentence has no verb.
        words: [
          "Groww, a fast-growing fintech company, leveraged Mesh’s innovative platform to elevate ",
          "high performer density from 5% to 15%",
          ". This transformation significantly enhanced workforce effectiveness. Improved performance reviews and calibration processes led to more efficient, data-driven, and fair outcomes.",
        ],
        story: "https://www.mesh.ai/case-studies-copy",
      },
    },
  },
  {
    name: "Maven",
    href: "/mesh-ai",
    story: async () => {
      const [{ MAVEN_STORY }, { loadStoryFonts }] = await Promise.all([import("@/components/maven/stories/mavenStory"), import("@/components/maven/stories/MavenStoryScene")]);
      loadStoryFonts();
      return MAVEN_STORY;
    },
    film: {
      // Rendered from src/components/maven/card-video/MavenFilm.tsx by scripts/render-video.mjs. Hosted on Cloudinary, the same file as public/maven/maven-card-v3.mp4.
      src: "https://res.cloudinary.com/des7zr831/video/upload/v1798729294/maven-card-v3_qwon6h.mp4",
      still: "/maven/maven-card-v3-poster.webp",
      shows:
        "One review took roughly 45 minutes to write, and 64% of reviews were paused halfway to look things up. Maven Suggests shows what Mesh already knows, and the manager copies a fact into the review. 74% of reviews had no next step: with the COIN framework Maven checks for four things, the manager writes the one that is missing, and all four are there. Every question was edited 3.6 times to find the right words: with Change tone the same review gets more diplomatic, and the manager decides to use it. Then the results: 45 minutes became 18, 63% of reviews pass the rubric instead of 20%, 60% less time on each review, 215% better feedback and up to $5,000 saved per manager.",
      about: {
        logo: { name: "DANA", src: "/home-cube/logos/dana.svg", width: 382, height: 109.22 },
        by: "Published by Mesh",
        // Mesh's own words, from the page the story is on.
        words: [
          "Dana integrated Mesh’s suite of AI-powered features, including AI rephrasing and analysis, into its performance review process. This saved them ",
          "60% time per form",
          ", significantly improving efficiency. The platform also achieved a ",
          "215% improvement in feedback quality",
          " and saved up to ",
          "$5,000 per manager",
          ", enabling managers to focus on strategic tasks.",
        ],
        story: "https://www.mesh.ai/case-studies-copy",
      },
    },
  },
  {
    name: "Rabbit",
    href: "/rabbit",
    story: async () => {
      const [{ RABBIT_STORY }, { loadStoryFonts }] = await Promise.all([import("@/components/rabbit/stories/rabbitStory"), import("@/components/maven/stories/MavenStoryScene")]);
      loadStoryFonts();
      return RABBIT_STORY;
    },
    film: {
      // Rendered from src/components/rabbit/card-video by scripts/render-video.mjs. Hosted on Cloudinary, the same file as public/rabbit/rabbit-card.mp4.
      src: "https://res.cloudinary.com/des7zr831/video/upload/v1798209728/rabbit-card_r5uzdi.mp4",
      still: "/rabbit/rabbit-card-poster.webp",
      shows:
        "The library of Rabbit, every component as big as it is used. The same table is put together twice, in 28 insertions with the components of 2025 and in 6 with those of 2026. One token is switched on, and four pages of Mesh turn dark at once. Then the pages become the library again: 79 components became 47, 31 are used by all seven teams, and they are detached 35% less often.",
      about: {
        logo: { name: "Mesh", src: "/home-cube/logos/mesh.svg", width: 108.24, height: 36 },
        by: "Design system, since August 2022",
        words: [
          "Rabbit is the design system I created and maintain at Mesh. In a year it went from ",
          "79 components to 47",
          ", and ",
          "31 of those are used by all seven teams",
          ", up from none. When a component doesn’t fit, designers detach it. That now happens ",
          "35% less often",
          ".",
        ],
      },
    },
  },
];
