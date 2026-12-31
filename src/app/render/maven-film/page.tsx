"use client";

import Stage from "@/components/film/Stage";
import MavenFilm, { FILM_SECONDS } from "@/components/maven/card-video/MavenFilm";
import { ready } from "@/components/maven/card-video/words";

//   node scripts/render-video.mjs --url http://localhost:3000/render/maven-film --out public/maven/maven-card-v3.mp4 --poster public/maven/maven-card-v3-poster.webp --fps 60 --quality 22 --pictures png --parts 4 --keys 53.13

export default function RenderMavenFilm() {
  return <Stage film={MavenFilm} seconds={FILM_SECONDS} ready={ready} />;
}
