import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

let server;
let geometry;
let tools;

before(async () => {
  server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  geometry = await server.ssrLoadModule('/src/utils/geometry.ts');
  tools = await server.ssrLoadModule('/src/utils/creativeTools.ts');
});

after(async () => {
  await server?.close();
});

const rabbit = { id: 'r', type: 'rabbit', x: 100, y: 100, width: 80, height: 40, color: '#fcfcfc', layer: 1 };
const rect = (shape) => [shape.x, shape.y, shape.width, shape.height];
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);

test('new figures follow the direction of the drag on each axis', () => {
  const start = { x: 100, y: 100 };
  for (const [end, expected] of [
    [{ x: 140, y: 120 }, { x: 100, y: 100, width: 40, height: 20, flipX: false, flipY: false }],
    [{ x: 60, y: 120 }, { x: 60, y: 100, width: 40, height: 20, flipX: true, flipY: false }],
    [{ x: 140, y: 80 }, { x: 100, y: 80, width: 40, height: 20, flipX: false, flipY: true }],
    [{ x: 60, y: 80 }, { x: 60, y: 80, width: 40, height: 20, flipX: true, flipY: true }],
    [{ x: 100, y: 100 }, { x: 100, y: 100, width: 0, height: 0, flipX: false, flipY: false }],
  ]) {
    assert.deepEqual(geometry.getDrawnBounds(start, end), expected);
  }
});

test('dragging past either edge flips independently and dragging back restores the original orientation', () => {
  const start = { x: 180, y: 140 };
  const horizontal = geometry.resizeShape(rabbit, 'se', start, { x: 60, y: 160 });
  assert.deepEqual(rect(horizontal), [60, 100, 40, 60]);
  assert.equal(horizontal.flipX, true);
  assert.equal(horizontal.flipY, undefined);
  const both = geometry.resizeShape(rabbit, 'se', start, { x: 60, y: 60 });
  assert.deepEqual(rect(both), [60, 60, 40, 40]);
  assert.equal(both.flipX, true);
  assert.equal(both.flipY, true);
  const restored = geometry.resizeShape(rabbit, 'se', start, { x: 170, y: 130 });
  assert.deepEqual(rect(restored), [100, 100, 70, 30]);
  assert.equal(restored.flipX, undefined);
  assert.equal(restored.flipY, undefined);
});

test('subsequent drags work on already flipped shapes, keeping a minimum size', () => {
  const flipped = { ...rabbit, flipX: true, flipY: true };
  const result = geometry.resizeShape(flipped, 'se', { x: 100, y: 100 }, { x: 200, y: 160 });
  assert.deepEqual(rect(result), [180, 140, 20, 20]);
  assert.equal(result.flipX, false);
  assert.equal(result.flipY, false);
  const nearEdge = geometry.resizeShape(rabbit, 'e', { x: 180, y: 120 }, { x: 99, y: 120 });
  assert.deepEqual(rect(nearEdge), [80, 100, 20, 40]);
  assert.equal(nearEdge.flipX, true);
});

test('rotated objects keep their opposite handle fixed while flipping', () => {
  const rotated = { ...rabbit, rotation: 90 };
  const result = geometry.resizeShape(rotated, 'e', { x: 140, y: 160 }, { x: 140, y: 60 });
  [130, 50, 20, 40].forEach((value, index) => near(rect(result)[index], value));
  assert.equal(result.flipX, true);
  assert.equal(result.rotation, 90);
});

test('circles remain valid when flipped and erased points use the flipped coordinates', () => {
  const circle = { id: 'c', type: 'circle', cx: 100, cy: 100, r: 30, color: '#000000', layer: 1 };
  const result = geometry.resizeShape(circle, 's', { x: 100, y: 130 }, { x: 100, y: 50 });
  assert.equal(result.cy, 60);
  assert.equal(result.rx, 30);
  assert.equal(result.ry, 10);
  assert.equal(result.flipY, true);
  const erased = tools.eraseShape({ ...rabbit, flipX: true, flipY: true }, [{ x: 120, y: 110 }], 5);
  assert.deepEqual(erased.erasures[0].points[0], { x: 0.75, y: 0.75 });
});
