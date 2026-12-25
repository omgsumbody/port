// The small signs of a case study. Each stands only at something that can be pressed.

function Line({ d, size = 1, weight = 2.2 }: { d: string; size?: number; weight?: number }) {
  return (
    <svg
      width={`${size}em`}
      height={`${size}em`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export const BackIcon = () => <Line size={1.25} weight={1.7} d="M20 12H4.5M11 5.5 4.5 12l6.5 6.5" />;
export const LeftIcon = () => <Line size={1.3} weight={1.7} d="M19.5 12h-15M10.5 6l-6 6 6 6" />;
export const RightIcon = () => <Line size={1.3} weight={1.7} d="M4.5 12h15M13.5 6l6 6-6 6" />;
export const OpenIcon = () => <Line d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />;
export const CloseIcon = () => <Line size={1.1} d="M5 5l14 14M19 5 5 19" />;
export const PlusIcon = () => <Line d="M12 4v16M4 12h16" />;
export const OutIcon = () => <Line size={0.9} d="M7 17 17.5 6.5M8.5 6.5h9v9" />;
export const DragIcon = () => <Line size={1.1} d="M3 12h18M7 7l-5 5 5 5M17 7l5 5-5 5" />;

/** Harsha's star, which stands at Summarize. */
export const StarIcon = () => (
  <svg width="1em" height="1em" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
    <path d="M9 0c.2 0 .4.2.4.4a8.2 8.2 0 0 0 8.2 8.2c.2 0 .4.2.4.4s-.2.4-.4.4a8.2 8.2 0 0 0-8.2 8.2c0 .2-.2.4-.4.4s-.4-.2-.4-.4A8.2 8.2 0 0 0 .4 9.4C.2 9.4 0 9.2 0 9s.2-.4.4-.4A8.2 8.2 0 0 0 8.6.4c0-.2.2-.4.4-.4Z" />
  </svg>
);
