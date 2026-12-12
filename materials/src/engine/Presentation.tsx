import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { scenes } from "../scenes";
import { Stage } from "./Stage";
import { useNavigation } from "./useNavigation";
const counts = scenes.map((s) => s.steps.length);
const total = counts.reduce((a, b) => a + b, 0);
export function Presentation() {
  const nav = useNavigation(counts);
  const scene = scenes[nav.scene];
  const Component = scene.component;
  const [help, setHelp] = useState(false);
  const [notice, setNotice] = useState("");
  const helpRef = useRef<HTMLDialogElement>(null);
  const helpTrigger = useRef<HTMLButtonElement>(null);
  const complete =
    counts.slice(0, nav.scene).reduce((a, b) => a + b, 0) + nav.step;
  useEffect(() => {
    document.title = `${scene.title} | OAI SC バックエンド実習`;
  }, [scene.title]);
  useEffect(() => {
    if (help) helpRef.current?.showModal();
    else if (helpRef.current?.open) {
      helpRef.current.close();
      helpTrigger.current?.focus();
    }
  }, [help]);
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setNotice("");
    } catch {
      setNotice(
        "全画面にできませんでした。ブラウザの全画面機能を利用してください。",
      );
    }
  }
  return (
    <Stage>
      <LayoutGroup>
        <div
          className={`presentation ${scene.dark ? "dark" : ""}`}
          data-scene={scene.id}
          data-scene-index={nav.scene}
          data-step={nav.step}
        >
          <header className="presentation-header">
            <div className="brand">
              <span className="brand-mark">OAI</span>
              <span>SC</span>
              <span className="brand-divider" />
              <span className="brand-caption">バックエンド実習</span>
            </div>
            <motion.div layout className="section-label">
              <span />
              {scene.section}
            </motion.div>
          </header>
          <div className="scene-container">
            <AnimatePresence
              initial={false}
              mode="popLayout"
              custom={nav.direction}
            >
              <motion.div
                key={scene.id}
                className="scene"
                custom={nav.direction}
                initial="enter"
                animate="center"
                exit="exit"
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 45 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: -d * 35 }),
                }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <Component step={nav.step} />
              </motion.div>
            </AnimatePresence>
          </div>
          <footer className="presentation-footer">
            <div className="footer-topic">
              <span className="footer-rule" />
              <span>{scene.title}</span>
            </div>
            <div className="step-status">
              <span>{scene.steps[nav.step]}</span>
              <div
                className="step-dots"
                aria-label={`段階 ${nav.step + 1} / ${scene.steps.length}`}
              >
                {scene.steps.map((s, i) => (
                  <span key={s} className={i <= nav.step ? "complete" : ""} />
                ))}
              </div>
            </div>
            <div className="footer-controls">
              <button
                ref={helpTrigger}
                onClick={() => setHelp(true)}
                aria-label="操作方法"
              >
                操作方法
              </button>
              <button onClick={fullscreen} aria-label="全画面表示を切り替え">
                全画面
              </button>
              <span className="footer-divider" />
              <button
                disabled={nav.first}
                onClick={() => nav.move(-1)}
                aria-label="前の段階へ"
              >
                前へ
              </button>
              <button
                disabled={nav.last}
                onClick={() => nav.move(1)}
                aria-label="次の段階へ"
              >
                次へ
              </button>
              <div className="page-number">
                <strong>{String(nav.scene + 1).padStart(2, "0")}</strong>
                <span> / {scenes.length}</span>
              </div>
            </div>
          </footer>
          <div className="deck-progress" aria-hidden="true">
            <motion.div
              initial={false}
              animate={{ scaleX: (complete + 1) / total }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {nav.scene + 1}ページ、{scene.title}。{scene.steps[nav.step]}
          </span>
          {notice && (
            <div
              role="status"
              className="fullscreen-notice"
              onClick={() => setNotice("")}
            >
              {notice}
            </div>
          )}
          <dialog
            ref={helpRef}
            className="help-dialog"
            aria-labelledby="help-title"
            onCancel={(e) => {
              e.preventDefault();
              setHelp(false);
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setHelp(false);
            }}
          >
            <h2 id="help-title">スライドの操作</h2>
            <div>
              <kbd>→</kbd>
              <p>次の段階へ。最後の段階から次のページへ進みます。</p>
            </div>
            <div>
              <kbd>←</kbd>
              <p>前の段階へ。最初の段階から前のページの最後へ戻ります。</p>
            </div>
            <p>
              画面下の「前へ」「次へ」でも操作できます。全画面を終了するにはEscを押します。
            </p>
            <p>OSの「視差効果を減らす」設定に対応しています。</p>
            <button autoFocus onClick={() => setHelp(false)}>
              閉じる
            </button>
          </dialog>
        </div>
      </LayoutGroup>
    </Stage>
  );
}
