import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

let server;
let tools;
let clipboard;
let pictures;

before(async () => {
  server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  tools = await server.ssrLoadModule('/src/utils/creativeTools.ts');
  clipboard = await server.ssrLoadModule('/src/utils/clipboard.ts');
  pictures = await server.ssrLoadModule('/src/utils/coloringPictures.ts');
});

after(async () => {
  await server?.close();
});

test('erasures use local coordinates and survive moving, rotation and clipboard copying', () => {
  const shape = { id: 'a', type: 'rect', x: 10, y: 20, width: 100, height: 50, color: '#000000', layer: 1, rotation: 90 };
  const erased = tools.eraseShape(shape, [{ x: 60, y: 45 }], 10);
  assert.deepEqual(erased.erasures[0].points[0], { x: 0.5, y: 0.5 });
  assert.equal(erased.erasures[0].width, 0.1);
  assert.equal(tools.eraseShape(shape, [{ x: 500, y: 500 }], 10), shape);
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([erased]));
  assert.equal(parsed.status, 'valid');
  const pasted = clipboard.cloneShapes(parsed.shapes, 20)[0];
  assert.equal(pasted.x, 30);
  assert.deepEqual(pasted.erasures, erased.erasures);
});

test('mirroring preserves geometry and reverses the appearance of an asymmetric drawing', () => {
  const shape = { id: 'a', type: 'freehand', x: 10, y: 20, width: 30, height: 40, points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], strokeWidth: 5, brushStyle: 'rainbow', color: '#000000', layer: 1 };
  const mirrored = tools.mirrorShape(shape, 100);
  assert.equal(mirrored.x, 160);
  assert.equal(mirrored.flipX, true);
  assert.notEqual(mirrored.id, shape.id);
  assert.equal(clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([mirrored])).status, 'valid');
  const line = { id: 'line', type: 'line', x1: 10, y1: 20, x2: 40, y2: 50, color: '#000000', layer: 1 };
  assert.deepEqual([tools.mirrorShape(line, 100).x1, tools.mirrorShape(line, 100).x2], [190, 160]);
});

test('fill colors the parts of multicolored shapes and templates contain colorable shapes', () => {
  const rainbow = { id: 'r', type: 'rainbow', x: 0, y: 0, width: 100, height: 50, layer: 1 };
  const filled = tools.colorShape(rainbow, '#123456');
  assert.equal(Object.keys(filled.partColors).length, 7);
  assert.ok(Object.values(filled.partColors).every((color) => color === '#123456'));
  for (const name of ['flower', 'house', 'rocket']) {
    const shapes = pictures.createColoringPicture(name, 800, 600, 2);
    assert.ok(shapes.length > 1);
    assert.ok(shapes.some((shape) => shape.color === '#ffffff'));
    assert.ok(shapes.every((shape) => shape.layer === 2 && shape.groupId === shapes[0].groupId));
    assert.equal(clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes(shapes)).status, 'valid');
  }
});
