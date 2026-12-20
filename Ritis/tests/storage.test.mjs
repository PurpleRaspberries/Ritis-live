import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

let server;
let loadDrawingFromFile;
let saveDrawingToFile;
let savedBlob;
const originalFileReader = globalThis.FileReader;
const originalAlert = globalThis.alert;
const originalWindow = globalThis.window;
const originalDocument = globalThis.document;
const originalCreateObjectURL = URL.createObjectURL;

before(async () => {
  server = await createServer({
    configFile: false,
    root: fileURLToPath(new URL('..', import.meta.url)),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  ({ loadDrawingFromFile, saveDrawingToFile } = await server.ssrLoadModule('/src/utils/storage.ts'));
  globalThis.FileReader = class {
    readAsText(file) {
      file.text().then((text) => this.onload({ target: { result: text } }));
    }
  };
});

after(async () => {
  globalThis.FileReader = originalFileReader;
  globalThis.alert = originalAlert;
  globalThis.window = originalWindow;
  globalThis.document = originalDocument;
  URL.createObjectURL = originalCreateObjectURL;
  await server?.close();
});

function openDrawing(file) {
  return new Promise((resolve) => {
    globalThis.alert = (message) => resolve({ error: message });
    loadDrawingFromFile(file, (shapes, background) => resolve({ shapes, background }), 'sv');
  });
}

function drawingFile(value) {
  return new Blob([JSON.stringify(value)], { type: 'application/json' });
}

test('saved RGBA backgrounds reopen with the original color and opacity', async () => {
  globalThis.window = { setTimeout: () => 0 };
  globalThis.document = { createElement: () => ({ click() {} }) };
  URL.createObjectURL = (blob) => {
    savedBlob = blob;
    return 'blob:test';
  };
  const shapes = [{ id: 'a', type: 'rect', x: 1, y: 2, width: 30, height: 40, color: '#123456', layer: 1 }];
  for (const opacity of [1, 0.37]) {
    await saveDrawingToFile(shapes, 'test', 'sv', `rgba(18, 52, 86, ${opacity})`);
    const result = await openDrawing(savedBlob);
    assert.deepEqual(result, { shapes, background: { color: '#123456', opacity } });
  }
});

test('rabbit colors survive saving and reopening drawings', async () => {
  globalThis.window = { setTimeout: () => 0 };
  globalThis.document = { createElement: () => ({ click() {} }) };
  URL.createObjectURL = (blob) => {
    savedBlob = blob;
    return 'blob:test';
  };
  const shapes = [
    { id: 'old', type: 'rabbit', x: 1, y: 2, width: 30, height: 40, color: '#123456', layer: 1 },
    { id: 'new', type: 'rabbit', x: 5, y: 6, width: 70, height: 80, color: '#fcfcfc', layer: 1, flipX: true, flipY: true, partColors: { 'rabbit-pink': '#abcdef' } },
  ];
  await saveDrawingToFile(shapes, 'test', 'sv', null);
  assert.deepEqual((await openDrawing(savedBlob)).shapes, shapes);
});

test('dog colors survive saving and reopening drawings', async () => {
  globalThis.window = { setTimeout: () => 0 };
  globalThis.document = { createElement: () => ({ click() {} }) };
  URL.createObjectURL = (blob) => {
    savedBlob = blob;
    return 'blob:test';
  };
  const shapes = [
    { id: 'dog', type: 'dog', x: 5, y: 6, width: 70, height: 80, color: '#fcb760', layer: 1, flipX: true, partColors: { 'dog-light': '#abcdef' } },
  ];
  await saveDrawingToFile(shapes, 'test', 'sv', null);
  assert.deepEqual((await openDrawing(savedBlob)).shapes, shapes);
});

test('tracing guides retain their identity when a drawing is saved and reopened', async () => {
  globalThis.window = { setTimeout: () => 0 };
  globalThis.document = { createElement: () => ({ click() {} }) };
  URL.createObjectURL = (blob) => {
    savedBlob = blob;
    return 'blob:test';
  };
  const shapes = [{ id: 'guide', type: 'freehand', x: 10, y: 20, width: 50, height: 50, points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], strokeWidth: 4, brushStyle: 'dots', traceGuide: true, color: '#64748b', layer: 1 }];
  await saveDrawingToFile(shapes, 'test', 'sv', null);
  assert.deepEqual((await openDrawing(savedBlob)).shapes, shapes);
});

test('filled freehand drawings retain their fill color when saved and reopened', async () => {
  globalThis.window = { setTimeout: () => 0 };
  globalThis.document = { createElement: () => ({ click() {} }) };
  URL.createObjectURL = (blob) => {
    savedBlob = blob;
    return 'blob:test';
  };
  const shapes = [{
    id: 'filled', type: 'freehand', x: 10, y: 20, width: 50, height: 40,
    points: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 0 }],
    strokeWidth: 4, color: '#000000', fillColor: '#123456', layer: 1,
  }];
  await saveDrawingToFile(shapes, 'test', 'sv', null);
  assert.deepEqual((await openDrawing(savedBlob)).shapes, shapes);
});

test('older hex, transparent and background-less drawings remain readable', async () => {
  for (const [input, expected] of [
    [{ shapes: [], backgroundColor: '#AaBbCc' }, { color: '#AaBbCc', opacity: 1 }],
    [{ shapes: [], backgroundColor: null }, null],
    [[], { color: '#ffffff', opacity: 1 }],
    [{ shapes: [] }, { color: '#ffffff', opacity: 1 }],
    [{ shapes: [], backgroundColor: 'rgba(0, 10, 255, 0)' }, { color: '#000aff', opacity: 0 }],
    [{ shapes: [], backgroundColor: 'rgb(1, 2, 3)' }, { color: '#010203', opacity: 1 }],
  ]) {
    assert.deepEqual((await openDrawing(drawingFile(input))).background, expected);
  }
});

test('invalid background values are rejected', async () => {
  for (const backgroundColor of ['rgba(256, 1, 2, 1)', 'rgba(1, 2, 3, 1.5)', 'rgba(1, 2, 3, .)', '#xyz123', 123]) {
    assert.equal((await openDrawing(drawingFile({ shapes: [], backgroundColor }))).error, 'Filen verkar inte vara en giltig ritning.');
  }
});

test('invalid eraser and brush data in drawings is rejected', async () => {
  const shape = { id: 'a', type: 'freehand', x: 1, y: 2, width: 30, height: 40, points: [{ x: 0, y: 0 }], strokeWidth: 4, color: '#123456', layer: 1 };
  for (const extra of [
    { erasures: [{ width: 1, points: [] }] },
    { erasures: [{ width: 0, points: [{ x: 0, y: 0 }] }] },
    { flipX: 'yes' },
    { flipY: 'yes' },
    { traceGuide: 'yes' },
    { brushStyle: 'unknown' },
    { fillColor: 123 },
  ]) {
    const result = await openDrawing(drawingFile({ shapes: [{ ...shape, ...extra }] }));
    assert.equal(result.error, 'Filen verkar inte vara en giltig ritning.');
  }
});
