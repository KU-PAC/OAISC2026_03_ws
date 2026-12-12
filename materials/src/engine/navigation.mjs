/** @typedef {{scene: number, step: number, direction: number}} Position */
/**
 * A pure transition keeps rapid key input and reverse navigation deterministic.
 * @param {Position} current
 * @param {number} delta
 * @param {readonly number[]} counts
 * @returns {Position}
 */
export function advance(current, delta, counts) {
  if (!counts.length || !delta) return current;
  const { scene, step } = current;
  if (delta > 0) {
    if (step < counts[scene] - 1)
      return { scene, step: step + 1, direction: 1 };
    if (scene < counts.length - 1)
      return { scene: scene + 1, step: 0, direction: 1 };
  } else {
    if (step > 0) return { scene, step: step - 1, direction: -1 };
    if (scene > 0)
      return { scene: scene - 1, step: counts[scene - 1] - 1, direction: -1 };
  }
  return current;
}
