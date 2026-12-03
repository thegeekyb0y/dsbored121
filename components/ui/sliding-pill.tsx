interface SlidingPillProps {
  pill: { left: number; width: number } | null;
}

/**
 * The blue surface that slides between segmented-control options. It sits
 * behind the buttons so the labels never change size or reflow when selected.
 */
export function SlidingPill({ pill }: SlidingPillProps) {
  if (!pill) return null;

  return (
    <span
      aria-hidden="true"
      className="segment-active absolute inset-y-1 left-0 rounded-pill transition-[transform,width] duration-200 ease-out"
      style={{
        width: `${pill.width}px`,
        transform: `translateX(${pill.left}px)`,
      }}
    />
  );
}
