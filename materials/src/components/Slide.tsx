import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
export function Slide({
  title,
  lead,
  children,
  className = "",
}: {
  title: string;
  lead?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={`slide ${className}`}>
      <div className="heading">
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      <div className="slide-body">{children}</div>
    </article>
  );
}
export function Focus({
  active,
  children,
  className = "",
}: {
  active: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={`focus ${className}`}
      animate={{ opacity: active ? 1 : 0.38, y: active ? 0 : 8 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}
export function Reveal({
  show,
  children,
  className = "",
}: {
  show: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      aria-hidden={!show}
      style={{ pointerEvents: show ? "auto" : "none" }}
      initial={false}
      animate={{
        opacity: show ? 1 : 0,
        y: show ? 0 : 16,
        visibility: show ? "visible" : "hidden",
      }}
      transition={{ duration: 0.32 }}
    >
      {children}
    </motion.div>
  );
}
export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="note">
      <span className="note-line" />
      {children}
    </div>
  );
}
export function Code({ label, children, layoutId = "code-example" }: {
  label: string;
  children: string;
  layoutId?: string;
}) {
  return (
    <motion.div
      layoutId={layoutId}
      className="code-panel"
      transition={{ layout: { duration: 0.3 } }}
    >
      <div className="code-label">
        <i />
        <i />
        <i />
        <span>{label}</span>
      </div>
      <pre>
        <code>{children}</code>
      </pre>
    </motion.div>
  );
}
export function Card({
  tag,
  title,
  children,
  accent = false,
}: {
  tag?: string;
  title: string;
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={`card ${accent ? "accent" : ""}`}>
      {tag && <span className="eyebrow">{tag}</span>}
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}
export function Flow({
  items,
  step,
  className = "",
}: {
  items: { title: string; detail: string }[];
  step: number;
  className?: string;
}) {
  return (
    <div className={`flow ${className}`}>
      {items.map((item, i) => (
        <Focus active={i <= step} key={item.title}>
          <div className={`flow-node ${i === step ? "current" : ""}`}>
            <span className="flow-index">{String(i + 1).padStart(2, "0")}</span>
            <h2>{item.title}</h2>
            <p>{item.detail}</p>
          </div>
          {i < items.length - 1 && (
            <svg className="flow-arrow" viewBox="0 0 60 24" aria-hidden="true">
              <path d="M1 12h54m-9-8 9 8-9 8" />
            </svg>
          )}
        </Focus>
      ))}
    </div>
  );
}
export function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      if (ref.current) ref.current.textContent = String(value);
      previous.current = value;
      return;
    }
    const control = animate(previous.current, value, {
      duration: 0.5,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v));
      },
    });
    previous.current = value;
    return () => control.stop();
  }, [value, reduced]);
  return <span ref={ref}>{value}</span>;
}
export function Browser({
  children,
  address = "localhost:5173",
  className = "",
}: {
  children: ReactNode;
  address?: string;
  className?: string;
}) {
  return (
    <div className={`browser ${className}`}>
      <div className="browser-bar">
        <span className="browser-dots">● ● ●</span>
        <span>{address}</span>
      </div>
      <div className="browser-content">{children}</div>
    </div>
  );
}
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="checklist">
      {items.map((item) => (
        <li key={item}>
          <span>✓</span>
          {item}
        </li>
      ))}
    </ul>
  );
}
