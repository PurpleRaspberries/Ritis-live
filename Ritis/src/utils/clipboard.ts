import { textFontFamilies, type Shape } from '../types';
import { isBrushStyle, isEraserStrokes } from './creativeTools';

const clipboardPrefix = 'Ritis-objects-v1\n';
const boundedTypes = new Set([
  'rect', 'heart', 'rabbit', 'cat', 'dog', 'rainbow', 'cloud', 'unicorn',
  'sun', 'star', 'gingerbread', 'flower', 'leaf',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isShape(value: unknown): value is Shape {
  if (!isRecord(value)
    || typeof value.id !== 'string'
    || typeof value.type !== 'string'
    || !isNumber(value.layer) || !Number.isInteger(value.layer) || value.layer < 1 || value.layer > 5
    || (value.groupId !== undefined && typeof value.groupId !== 'string')
    || (value.rotation !== undefined && !isNumber(value.rotation))
    || (value.opacity !== undefined && (!isNumber(value.opacity) || value.opacity < 0 || value.opacity > 1))
    || (value.flipX !== undefined && typeof value.flipX !== 'boolean')
    || (value.flipY !== undefined && typeof value.flipY !== 'boolean')
    || (value.traceGuide !== undefined && typeof value.traceGuide !== 'boolean')
    || (value.erasures !== undefined && !isEraserStrokes(value.erasures))
    || (value.partColors !== undefined && (!isRecord(value.partColors) || Object.values(value.partColors).some((color) => typeof color !== 'string')))
    || (value.type !== 'rainbow' && typeof value.color !== 'string')
  ) return false;

  if (value.type === 'line') {
    return isNumber(value.x1) && isNumber(value.y1) && isNumber(value.x2) && isNumber(value.y2)
      && (value.strokeWidth === undefined || (isNumber(value.strokeWidth) && value.strokeWidth >= 0));
  }
  if (value.type === 'circle') {
    return isNumber(value.cx) && isNumber(value.cy) && isNumber(value.r) && value.r >= 0
      && (value.rx === undefined || (isNumber(value.rx) && value.rx >= 0))
      && (value.ry === undefined || (isNumber(value.ry) && value.ry >= 0));
  }
  if (value.type === 'text') {
    return isNumber(value.x) && isNumber(value.y) && typeof value.text === 'string'
      && isNumber(value.fontSize) && value.fontSize > 0
      && (value.fontFamily === undefined || textFontFamilies.some(({ value: font }) => font === value.fontFamily));
  }
  if (!isNumber(value.x) || !isNumber(value.y) || !isNumber(value.width) || value.width < 0
    || !isNumber(value.height) || value.height < 0) return false;
  if (value.type === 'freehand') {
    return isNumber(value.strokeWidth) && value.strokeWidth >= 0 && Array.isArray(value.points)
      && (value.brushStyle === undefined || isBrushStyle(value.brushStyle))
      && value.points.every((point: unknown) => isRecord(point) && isNumber(point.x) && isNumber(point.y));
  }
  if (value.type === 'spiderweb') return isNumber(value.strokeWidth) && value.strokeWidth >= 0;
  return boundedTypes.has(value.type);
}

export function serializeClipboardShapes(shapes: Shape[]): string {
  return clipboardPrefix + JSON.stringify(shapes);
}

export function parseClipboardShapes(text: string):
  | { status: 'unrelated' }
  | { status: 'invalid' }
  | { status: 'valid'; shapes: Shape[] } {
  if (!text.startsWith(clipboardPrefix)) return { status: 'unrelated' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(clipboardPrefix.length));
  } catch (error) {
    if (error instanceof SyntaxError) return { status: 'invalid' };
    throw error;
  }
  return Array.isArray(parsed) && parsed.length > 0 && parsed.every(isShape)
    ? { status: 'valid', shapes: parsed }
    : { status: 'invalid' };
}

export function cloneShapes(shapes: Shape[], offset: number): Shape[] {
  const groups = new Map<string, string>();
  return shapes.map((shape) => {
    if (shape.groupId && !groups.has(shape.groupId)) groups.set(shape.groupId, crypto.randomUUID());
    const position = shape.type === 'line'
      ? { x1: shape.x1 + offset, y1: shape.y1 + offset, x2: shape.x2 + offset, y2: shape.y2 + offset }
      : shape.type === 'circle'
        ? { cx: shape.cx + offset, cy: shape.cy + offset }
        : { x: shape.x + offset, y: shape.y + offset };
    return {
      ...shape,
      ...position,
      id: crypto.randomUUID(),
      groupId: shape.groupId ? groups.get(shape.groupId) : undefined,
    };
  });
}
