import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

let server;
let clipboard;

before(async () => {
  server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  clipboard = await server.ssrLoadModule('/src/utils/clipboard.ts');
});

after(async () => {
  await server?.close();
});

test('copied shapes round-trip and pasted groups receive new identities', () => {
  const shapes = [
    { id: 'a', type: 'rect', x: 10, y: 20, width: 30, height: 40, color: '#123456', layer: 1, flipY: true, groupId: 'group', partColors: { 'sun-rays': '#ffffff' } },
    { id: 'b', type: 'line', x1: 50, y1: 60, x2: 70, y2: 80, color: '#654321', layer: 2, groupId: 'group' },
    { id: 'c', type: 'circle', cx: 5, cy: 6, r: 7, color: '#000000', layer: 1 },
  ];
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes(shapes));
  assert.equal(parsed.status, 'valid');
  assert.deepEqual(parsed.shapes, shapes);

  const pasted = clipboard.cloneShapes(parsed.shapes, 20);
  assert.equal(pasted[0].x, 30);
  assert.equal(pasted[0].y, 40);
  assert.equal(pasted[1].x1, 70);
  assert.equal(pasted[1].x2, 90);
  assert.equal(pasted[2].cx, 25);
  assert.notEqual(pasted[0].id, shapes[0].id);
  assert.notEqual(pasted[0].groupId, shapes[0].groupId);
  assert.equal(pasted[0].groupId, pasted[1].groupId);
  assert.equal(pasted[2].groupId, undefined);
  assert.deepEqual(pasted[0].partColors, shapes[0].partColors);
  const secondPaste = clipboard.cloneShapes(parsed.shapes, 40);
  assert.notEqual(secondPaste[0].id, pasted[0].id);
  assert.notEqual(secondPaste[0].groupId, pasted[0].groupId);
});

test('text, rainbow and freehand shapes can be pasted without altering relative points', () => {
  const shapes = [
    { id: 'text', type: 'text', x: 10, y: 20, text: 'Hej', fontSize: 24, fontFamily: 'Arial, sans-serif', color: '#000000', layer: 1 },
    { id: 'rainbow', type: 'rainbow', x: 30, y: 40, width: 50, height: 60, layer: 2 },
    { id: 'pen', type: 'freehand', x: 70, y: 80, width: 90, height: 100, points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], strokeWidth: 3, color: '#123456', layer: 3 },
  ];
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes(shapes));
  assert.equal(parsed.status, 'valid');
  const pasted = clipboard.cloneShapes(parsed.shapes, 20);
  assert.equal(pasted[0].x, 30);
  assert.equal(pasted[1].y, 60);
  assert.equal(pasted[2].x, 90);
  assert.deepEqual(pasted[2].points, shapes[2].points);
});

test('unrelated clipboard text is ignored and malformed Ritis data is rejected', () => {
  assert.equal(clipboard.parseClipboardShapes('ordinary text').status, 'unrelated');
  for (const payload of [
    '{',
    '[]',
    JSON.stringify([{ id: 'a', type: 'circle', cx: 2, cy: 3, r: -1, color: '#000000', layer: 1 }]),
    JSON.stringify([{ id: 'a', type: 'rect', x: 1, y: 2, width: 3, color: '#000000', layer: 1 }]),
    JSON.stringify([{ id: 'a', type: 'rect', x: 1, y: 2, width: 3, height: 4, color: '#000000', layer: 1, flipY: 'yes' }]),
  ]) {
    assert.equal(clipboard.parseClipboardShapes(`Ritis-objects-v1\n${payload}`).status, 'invalid');
  }
});
