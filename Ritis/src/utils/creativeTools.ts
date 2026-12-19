import type { BrushStyle, EraserStroke, Shape, ShapeColorPartKey } from '../types';
import { getShapeColorParts } from './shapeColors';
import { getShapeLocalCoords } from './geometry';

type Point = { x: number; y: number };

export function isBrushStyle(value: unknown): value is BrushStyle {
  return value === 'plain' || value === 'dots' || value === 'rainbow' || value === 'glitter';
}

export function isEraserStrokes(value: unknown): value is EraserStroke[] {
  return Array.isArray(value) && value.every((stroke: unknown) => {
    if (typeof stroke !== 'object' || stroke === null || !('width' in stroke) || !('points' in stroke)
      || typeof stroke.width !== 'number' || !Number.isFinite(stroke.width) || stroke.width <= 0
      || !Array.isArray(stroke.points) || stroke.points.length === 0) return false;
    return stroke.points.every((point: unknown) => typeof point === 'object' && point !== null
      && 'x' in point && typeof point.x === 'number' && Number.isFinite(point.x)
      && 'y' in point && typeof point.y === 'number' && Number.isFinite(point.y));
  });
}

export function shapeBounds(shape: Shape) {
  if (shape.type === 'line') {
    return {
      x: Math.min(shape.x1, shape.x2), y: Math.min(shape.y1, shape.y2),
      width: Math.max(Math.abs(shape.x2 - shape.x1), 1),
      height: Math.max(Math.abs(shape.y2 - shape.y1), 1),
    };
  }
  if (shape.type === 'circle') {
    const rx = shape.rx ?? shape.r;
    const ry = shape.ry ?? shape.r;
    return { x: shape.cx - rx, y: shape.cy - ry, width: Math.max(rx * 2, 1), height: Math.max(ry * 2, 1) };
  }
  if (shape.type === 'text') {
    return { x: shape.x, y: shape.y, width: Math.max(shape.fontSize, shape.text.length * shape.fontSize * 0.65), height: shape.fontSize * 1.3 };
  }
  return { x: shape.x, y: shape.y, width: Math.max(shape.width, 1), height: Math.max(shape.height, 1) };
}

export function eraseShape(shape: Shape, points: Point[], width: number): Shape {
  const bounds = shapeBounds(shape);
  const localPoints = points.map((point) => getShapeLocalCoords(point, shape));
  const margin = width / 2 + ('strokeWidth' in shape ? (shape.strokeWidth ?? 4) / 2 : 0);
  const limits = localPoints.reduce((result, point) => ({
    minX: Math.min(result.minX, point.x), maxX: Math.max(result.maxX, point.x),
    minY: Math.min(result.minY, point.y), maxY: Math.max(result.maxY, point.y),
  }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
  if (limits.maxX + margin < bounds.x || limits.minX - margin > bounds.x + bounds.width
    || limits.maxY + margin < bounds.y || limits.minY - margin > bounds.y + bounds.height) return shape;
  const stroke: EraserStroke = {
    points: localPoints.map((point) => ({ x: (point.x - bounds.x) / bounds.width, y: (point.y - bounds.y) / bounds.height })),
    width: width / Math.max(bounds.width, bounds.height),
  };
  return { ...shape, erasures: [...(shape.erasures ?? []), stroke] };
}

export function colorShape(shape: Shape, color: string): Shape {
  const parts: Partial<Record<ShapeColorPartKey, string>> = { ...shape.partColors };
  for (const part of getShapeColorParts(shape)) parts[part.key] = color;
  return shape.type === 'rainbow'
    ? { ...shape, partColors: parts }
    : { ...shape, color, partColors: parts };
}

export function isClosedFreehand(shape: Shape): shape is Extract<Shape, { type: 'freehand' }> {
  if (shape.type !== 'freehand' || shape.points.length < 4) return false;
  const first = shape.points[0];
  const last = shape.points[shape.points.length - 1];
  const distance = Math.hypot((last.x - first.x) * shape.width, (last.y - first.y) * shape.height);
  return distance <= Math.max(shape.strokeWidth * 1.5, 8);
}

export function fillShape(shape: Shape, color: string): Shape {
  return isClosedFreehand(shape)
    ? { ...shape, fillColor: color }
    : colorShape(shape, color);
}

export function mirrorShape(shape: Shape, axis: number, id: string = crypto.randomUUID()): Shape {
  const common = { id, rotation: -(shape.rotation ?? 0) };
  if (shape.type === 'line') {
    return {
      ...shape, ...common, x1: 2 * axis - shape.x1, x2: 2 * axis - shape.x2,
      erasures: shape.erasures?.map((stroke) => ({
        ...stroke, points: stroke.points.map((point) => ({ ...point, x: 1 - point.x })),
      })),
    };
  }
  if (shape.type === 'circle') return { ...shape, ...common, cx: 2 * axis - shape.cx, flipX: !shape.flipX };
  const bounds = shapeBounds(shape);
  return { ...shape, ...common, x: 2 * axis - shape.x - bounds.width, flipX: !shape.flipX };
}
