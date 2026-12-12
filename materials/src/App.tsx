import { MotionConfig } from "motion/react";
import { Presentation } from "./engine/Presentation";
export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Presentation />
    </MotionConfig>
  );
}
