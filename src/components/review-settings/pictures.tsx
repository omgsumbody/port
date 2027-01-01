/* eslint-disable @next/next/no-img-element -- they are WebP in the size they are shown in already */

/** The pictures of this case study: their names in public/review-settings, and how big they are. */
const SIZES = {
  before: [1281, 646],
  after: [1280, 646],
  setup: [520, 330],
  dashboard: [520, 330],
  "old-map": [5294, 784],
  lattice: [283, 53],
  "15five": [281, 75],
  leapsome: [314, 69],
  "call-1": [1100, 622],
  "call-2": [1100, 622],
  "review-before-1": [730, 336],
  "review-before-2": [732, 239],
  "review-before-3": [729, 301],
  "review-before-4": [728, 288],
  "review-before-5": [728, 293],
  "review-before-6": [728, 260],
  "review-after-1": [724, 157],
  "review-after-2": [723, 181],
  "review-after-3": [724, 183],
  "review-after-4": [724, 191],
  "review-after-5": [724, 183],
  "review-after-6": [724, 184],
  "review-after-7": [723, 181],
  "review-after-8": [723, 189],
  "review-after-9": [723, 182],
  "review-after-10": [723, 197],
  "review-after-11": [724, 197],
  "review-after-12": [671, 198],
  "map-1": [738, 454],
  "map-2": [922, 514],
  "map-3": [922, 584],
  "map-4": [763, 355],
  "map-5": [795, 467],
  "note-1": [558, 419],
  "note-2": [560, 420],
  "note-3": [568, 427],
  "wire-1": [1024, 579],
  "wire-2": [1024, 328],
  "wire-3": [1012, 1028],
  "wire-4": [1024, 509],
  "wire-5": [1024, 314],
  "wire-6": [1008, 563],
  "wire-7": [1009, 567],
  "wire-8": [1012, 344],
  "wire-9": [1024, 841],
  "wire-10": [1024, 199],
  "sync-1": [1100, 622],
  "sync-2": [1100, 622],
  "step-1": [1273, 760],
  "step-2": [1037, 680],
  "step-3": [1046, 726],
  "step-4": [1029, 680],
  "step-5": [1026, 680],
  "step-6": [1037, 680],
  "step-7": [1023, 690],
  "step-8": [1279, 786],
  "step-9": [1039, 680],
  "step-10": [1281, 802],
} as const;
export type PictureName = keyof typeof SIZES;

export const source = (name: string) => `/review-settings/${name}.webp`;
export const sizeOf = (name: PictureName) => SIZES[name];

type Props = Omit<React.ComponentProps<"img">, "src" | "width" | "height"> & {
  name: PictureName;
  alt: string;
  /** It is on the first screen, so it doesn't wait. */
  soon?: boolean;
};
export function Picture({ name, alt, soon, ...more }: Props) {
  const [width, height] = SIZES[name];
  const img = <img src={source(name)} alt={alt} width={width} height={height} loading={soon ? "eager" : "lazy"} decoding="async" {...more} />;
  if (!soon) return img;
  // A phone gets another page (MobileSummary), and would fetch these for nothing.
  return (
    <picture className="contents">
      <source media="(width < 48rem)" srcSet="data:," />
      {img}
    </picture>
  );
}
