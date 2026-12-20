import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

let server;
let tools;
let clipboard;
let pictures;
let shapeColors;
let tracing;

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
  shapeColors = await server.ssrLoadModule('/src/utils/shapeColors.ts');
  tracing = await server.ssrLoadModule('/src/utils/tracingPictures.ts');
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

test('fill colors the parts of multicolored shapes', () => {
  const rainbow = { id: 'r', type: 'rainbow', x: 0, y: 0, width: 100, height: 50, layer: 1 };
  const filled = tools.colorShape(rainbow, '#123456');
  assert.equal(Object.keys(filled.partColors).length, 7);
  assert.ok(Object.values(filled.partColors).every((color) => color === '#123456'));
});

test('fill colors the inside of closed freehand drawings without changing their outline', () => {
  const closed = {
    id: 'closed', type: 'freehand', x: 0, y: 0, width: 100, height: 60,
    points: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0.02, y: 0.02 }],
    strokeWidth: 4, color: '#000000', layer: 1,
  };
  assert.equal(tools.isClosedFreehand(closed), true);
  const filled = tools.fillShape(closed, '#123456');
  assert.equal(filled.fillColor, '#123456');
  assert.equal(filled.color, '#000000');
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([filled]));
  assert.equal(parsed.status, 'valid');
  assert.equal(parsed.shapes[0].fillColor, '#123456');

  const open = { ...closed, id: 'open', points: closed.points.slice(0, 4) };
  assert.equal(tools.isClosedFreehand(open), false);
  const recolored = tools.fillShape(open, '#654321');
  assert.equal(recolored.fillColor, undefined);
  assert.equal(recolored.color, '#654321');
});

test('rabbit colors preserve legacy bodies and individually edited parts', () => {
  const rabbit = { id: 'r', type: 'rabbit', x: 0, y: 0, width: 100, height: 100, color: '#123456', layer: 1 };
  assert.deepEqual(shapeColors.getShapeColorParts(rabbit), [
    { key: 'rabbit-body', color: '#123456' },
    { key: 'rabbit-pink', color: shapeColors.rabbitDefaultColors.pink },
    { key: 'rabbit-lilac', color: shapeColors.rabbitDefaultColors.lilac },
    { key: 'rabbit-outline', color: shapeColors.rabbitDefaultColors.outline },
  ]);
  const edited = { ...rabbit, partColors: { 'rabbit-pink': '#abcdef' } };
  assert.equal(shapeColors.getShapeColorParts(edited)[1].color, '#abcdef');
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([edited]));
  assert.equal(parsed.status, 'valid');
  assert.deepEqual(parsed.shapes[0], edited);
  const filled = tools.colorShape(edited, '#654321');
  assert.equal(filled.color, '#654321');
  assert.deepEqual(Object.values(filled.partColors), Array(4).fill('#654321'));
});

test('cat colors and copies retain independently edited image parts', () => {
  const cat = {
    id: 'cat', type: 'cat', x: 10, y: 20, width: 100, height: 100,
    color: shapeColors.catDefaultColors.body, layer: 1,
    partColors: { 'cat-lilac': '#123456' },
  };
  assert.deepEqual(shapeColors.getShapeColorParts(cat), [
    { key: 'cat-body', color: shapeColors.catDefaultColors.body },
    { key: 'cat-pink', color: shapeColors.catDefaultColors.pink },
    { key: 'cat-lilac', color: '#123456' },
    { key: 'cat-outline', color: shapeColors.catDefaultColors.outline },
  ]);
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([cat]));
  assert.equal(parsed.status, 'valid');
  assert.deepEqual(parsed.shapes[0], cat);
  assert.deepEqual(Object.values(tools.colorShape(cat, '#abcdef').partColors), Array(4).fill('#abcdef'));
});

test('dog colors and copies retain independently edited image parts', () => {
  const dog = {
    id: 'dog', type: 'dog', x: 10, y: 20, width: 100, height: 100,
    color: shapeColors.dogDefaultColors.body, layer: 1,
    partColors: { 'dog-light': '#123456' },
  };
  assert.deepEqual(shapeColors.getShapeColorParts(dog), [
    { key: 'dog-body', color: shapeColors.dogDefaultColors.body },
    { key: 'dog-light', color: '#123456' },
    { key: 'dog-pink', color: shapeColors.dogDefaultColors.pink },
    { key: 'dog-outline', color: shapeColors.dogDefaultColors.outline },
  ]);
  const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes([dog]));
  assert.equal(parsed.status, 'valid');
  assert.deepEqual(parsed.shapes[0], dog);
  assert.deepEqual(Object.values(tools.colorShape(dog, '#abcdef').partColors), Array(4).fill('#abcdef'));
});

test('tracing pictures fit the canvas and retain their grouped dotted guides when copied', () => {
  assert.equal(tracing.tracingPictures.length, 5);
  for (const { picture } of tracing.tracingPictures) {
    for (const [width, height] of [[1000, 800], [360, 280], [168, 512]]) {
      const shapes = tracing.createTracingPicture(picture, width, height, 2);
      assert.ok(shapes.length > 0);
      assert.equal(new Set(shapes.map((shape) => shape.id)).size, shapes.length);
      for (const shape of shapes) {
        assert.equal(shape.groupId, shapes[0].groupId);
        assert.equal(shape.traceGuide, true);
        assert.equal(shape.brushStyle, 'dots');
        assert.equal(shape.layer, 2);
        assert.ok(shape.points.length >= 2);
        assert.ok(shape.x >= 0 && shape.y >= 0);
        assert.ok(shape.x + shape.width <= width && shape.y + shape.height <= height);
      }
      const parsed = clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes(shapes));
      assert.equal(parsed.status, 'valid');
      assert.deepEqual(parsed.shapes, shapes);
      if (width === 168) {
        const left = Math.min(...shapes.map((shape) => shape.x));
        const right = Math.max(...shapes.map((shape) => shape.x + shape.width));
        assert.ok(right - left >= width * 0.8, picture);
      }
    }
  }
});

test('coloring pictures are larger, detailed, grouped and fit different canvas sizes', () => {
  assert.ok(pictures.coloringPictures.length >= 7);
  for (const { picture } of pictures.coloringPictures) {
    const shapes = pictures.createColoringPicture(picture, 1000, 800, 2);
    assert.ok(shapes.filter((shape) => shape.color === '#ffffff').length >= 8, picture);
    assert.ok(shapes.every((shape) => shape.layer === 2 && shape.groupId === shapes[0].groupId));
    assert.equal(new Set(shapes.map((shape) => shape.id)).size, shapes.length);
    assert.equal(clipboard.parseClipboardShapes(clipboard.serializeClipboardShapes(shapes)).status, 'valid');

    for (const [width, height] of [[1000, 800], [360, 280]]) {
      const current = pictures.createColoringPicture(picture, width, height, 2);
      const corners = current.flatMap((shape) => {
        const bounds = tools.shapeBounds(shape);
        const cx = bounds.x + bounds.width / 2;
        const cy = bounds.y + bounds.height / 2;
        const angle = (shape.rotation ?? 0) * Math.PI / 180;
        return [[bounds.x, bounds.y], [bounds.x + bounds.width, bounds.y],
          [bounds.x, bounds.y + bounds.height], [bounds.x + bounds.width, bounds.y + bounds.height]]
          .map(([px, py]) => ({
            x: cx + (px - cx) * Math.cos(angle) - (py - cy) * Math.sin(angle),
            y: cy + (px - cx) * Math.sin(angle) + (py - cy) * Math.cos(angle),
          }));
      });
      const left = Math.min(...corners.map((point) => point.x));
      const right = Math.max(...corners.map((point) => point.x));
      const top = Math.min(...corners.map((point) => point.y));
      const bottom = Math.max(...corners.map((point) => point.y));
      assert.ok(left >= 0 && top >= 0 && right <= width && bottom <= height, picture);
      if (width === 1000) assert.ok(right - left >= 400 && bottom - top >= 300, picture);
    }
  }
});
