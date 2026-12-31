"use client";

import Stage from "@/components/film/Stage";
import ReviewFilm, { FILM_SECONDS } from "@/components/review-settings/card-video/ReviewFilm";

//   node scripts/render-video.mjs --url http://localhost:3000/render/review-card --out public/review-settings/review-card-v3.mp4 --poster public/review-settings/review-card-v3-poster.webp --fps 60 --quality 22 --pictures png --parts 4 --keys 49.23

export default function RenderReviewCard() {
  return <Stage film={ReviewFilm} seconds={FILM_SECONDS} />;
}
