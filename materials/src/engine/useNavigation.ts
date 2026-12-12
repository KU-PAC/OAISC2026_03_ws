import { useCallback, useEffect, useState } from "react";
import { advance } from "./navigation.mjs";
export function useNavigation(counts: readonly number[]) {
  const [position, setPosition] = useState({ scene: 0, step: 0, direction: 1 });
  const move = useCallback(
    (delta: number) => setPosition((p) => advance(p, delta, counts)),
    [counts],
  );
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (target instanceof Element &&
          target.closest(
            'input, textarea, select, [contenteditable="true"], dialog[open], [role="dialog"]',
          ))
      )
        return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);
  return {
    ...position,
    move,
    first: position.scene === 0 && position.step === 0,
    last:
      position.scene === counts.length - 1 &&
      position.step === counts.at(-1)! - 1,
  };
}
