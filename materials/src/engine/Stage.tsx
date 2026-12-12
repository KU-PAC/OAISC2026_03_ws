import { useLayoutEffect, useState, type ReactNode } from "react";
export function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(() =>
    Math.min(window.innerWidth / 1920, window.innerHeight / 1080),
  );
  useLayoutEffect(() => {
    const resize = () =>
      setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    window.addEventListener("resize", resize);
    resize();
    return () => window.removeEventListener("resize", resize);
  }, []);
  return (
    <div className="viewport">
      <main
        className="stage"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        aria-label="講義スライド"
      >
        {children}
      </main>
    </div>
  );
}
