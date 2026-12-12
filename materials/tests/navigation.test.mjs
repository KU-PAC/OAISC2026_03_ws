import test from "node:test";
import assert from "node:assert/strict";
import { advance } from "../src/engine/navigation.mjs";
const counts = [2, 1, 4, 3];
test("forward and backward visits every state in matching order, including single-step scenes", () => {
  let position = { scene: 0, step: 0, direction: 1 };
  const path = [{ ...position }];
  for (let i = 1; i < 10; i++) {
    position = advance(position, 1, counts);
    path.push(position);
  }
  assert.deepEqual(
    path.map((p) => [p.scene, p.step]),
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [2, 0],
      [2, 1],
      [2, 2],
      [2, 3],
      [3, 0],
      [3, 1],
      [3, 2],
    ],
  );
  assert.equal(advance(position, 1, counts), position);
  for (let i = 8; i >= 0; i--) {
    position = advance(position, -1, counts);
    assert.deepEqual(
      [position.scene, position.step],
      [path[i].scene, path[i].step],
    );
  }
  assert.equal(advance(position, -1, counts), position);
});
test("long bursts remain within the first and final states", () => {
  let position = { scene: 0, step: 0, direction: 1 };
  for (let i = 0; i < 1000; i++) position = advance(position, 1, counts);
  assert.deepEqual([position.scene, position.step], [3, 2]);
  for (let i = 0; i < 1000; i++) position = advance(position, -1, counts);
  assert.deepEqual([position.scene, position.step], [0, 0]);
});
