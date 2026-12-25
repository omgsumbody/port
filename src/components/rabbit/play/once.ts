import { useCallback, useEffect, useRef, type RefObject } from "react";
import { still } from "@/components/case-study/watch";

/**
 * Plays a piece once, by itself, as soon as most of it can be seen: it does what a visitor's first press would do. What comes back
 * is for the visitor's own presses, and whoever presses first is left alone. With reduced motion nothing changes in front of the
 * visitor: it is already done when the page opens.
 */
export function useOnce<To>(box: RefObject<HTMLElement | null>, turn: (to: To) => void, first: NoInfer<To>, on = true, after = 700) {
  const touched = useRef(false);
  useEffect(() => {
    if (!on) return;
    let wait: ReturnType<typeof setTimeout>;
    if (still()) {
      wait = setTimeout(() => !touched.current && turn(first));
      return () => clearTimeout(wait);
    }
    const watch = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        watch.disconnect();
        wait = setTimeout(() => !touched.current && turn(first), after);
      },
      { threshold: 0.8 },
    );
    watch.observe(box.current!);
    return () => {
      watch.disconnect();
      clearTimeout(wait);
    };
  }, [box, turn, first, on, after]);
  return useCallback(
    (to: To) => {
      touched.current = true;
      turn(to);
    },
    [turn],
  );
}
