import type { ComponentType } from "react";
export interface SceneProps {
  step: number;
}
export interface SceneDefinition {
  id: string;
  section: string;
  title: string;
  steps: readonly string[];
  component: ComponentType<SceneProps>;
  dark?: boolean;
}
