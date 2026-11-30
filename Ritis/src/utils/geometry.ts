// Innehåller hjälpmedel för geometriska omvandlingar i ritytan.
// Används av pekarlogiken för att räkna om skärmpositioner till SVG-koordinater.
import React from 'react';
import type { ResizeHandle, Shape } from '../types';

export function getSvgCoordsFromClient(svg: SVGSVGElement, clientX: number, clientY: number) {
  const matrix = svg.getScreenCTM();
  if (matrix) {
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const transformedPoint = point.matrixTransform(matrix.inverse());
    return { x: transformedPoint.x, y: transformedPoint.y };
  }

  const rect = svg.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

export function getSvgCoords(e: React.PointerEvent<SVGSVGElement>) {
  return getSvgCoordsFromClient(e.currentTarget, e.clientX, e.clientY);
}

export function getShapeRotationCenter(shape: Shape) {
  if (shape.type === 'line') {
    return { x: (shape.x1 + shape.x2) / 2, y: (shape.y1 + shape.y2) / 2 };
  }
  if (shape.type === 'circle') {
    return { x: shape.cx, y: shape.cy };
  }
  if (shape.type === 'text') {
    const width = Math.max(shape.fontSize, shape.text.length * shape.fontSize * 0.65);
    return { x: shape.x + width / 2, y: shape.y + shape.fontSize * 1.3 / 2 };
  }
  return { x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 };
}

export function getUnrotatedCoords(point: { x: number; y: number }, shape: Shape) {
  const rotation = shape.rotation ?? 0;
  if (rotation === 0) return point;

  const center = getShapeRotationCenter(shape);
  const radians = -rotation * Math.PI / 180;
  const dx = point.x - center.x;
  const dy = point.y - center.y;

  return {
    x: center.x + dx * Math.cos(radians) - dy * Math.sin(radians),
    y: center.y + dx * Math.sin(radians) + dy * Math.cos(radians),
  };
}

export function getShapeLocalCoords(point: { x: number; y: number }, shape: Shape) {
  const unrotated = getUnrotatedCoords(point, shape);
  const center = getShapeRotationCenter(shape);
  return {
    x: shape.flipX ? 2 * center.x - unrotated.x : unrotated.x,
    y: shape.flipY ? 2 * center.y - unrotated.y : unrotated.y,
  };
}

export function getDrawnBounds(start: { x: number; y: number }, end: { x: number; y: number }) {
  return {
    x: Math.min(start.x, end.x),
    y: Math.min(start.y, end.y),
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
    flipX: end.x < start.x,
    flipY: end.y < start.y,
  };
}

type BoxHandle = Exclude<ResizeHandle, 'line-start' | 'line-end' | 'rotate'>;
type ResizableShape = Exclude<Shape, { type: 'line' | 'text' }>;

export function resizeShape(
  shape: ResizableShape,
  handle: BoxHandle,
  start: { x: number; y: number },
  pointer: { x: number; y: number },
): ResizableShape {
  const center = getShapeRotationCenter(shape);
  const startLocal = getShapeLocalCoords(start, shape);
  const pointerLocal = getShapeLocalCoords(pointer, shape);
  const dx = pointerLocal.x - startLocal.x;
  const dy = pointerLocal.y - startLocal.y;
  const width = shape.type === 'circle' ? (shape.rx ?? shape.r) * 2 : shape.width;
  const height = shape.type === 'circle' ? (shape.ry ?? shape.r) * 2 : shape.height;
  const minimum = shape.type === 'circle' ? 10 : 20;

  const resizeAxis = (size: number, delta: number, negative: boolean, positive: boolean) => {
    if (!negative && !positive) return { size, offset: 0, crossed: false };
    const direction = negative ? -1 : 1;
    const signedSize = size + direction * delta;
    const crossed = signedSize < 0;
    const nextSize = Math.max(Math.abs(signedSize), minimum);
    const anchor = -direction * size / 2;
    return { size: nextSize, offset: anchor + direction * (crossed ? -1 : 1) * nextSize / 2, crossed };
  };
  const horizontal = resizeAxis(width, dx, handle.includes('w'), handle.includes('e'));
  const vertical = resizeAxis(height, dy, handle.includes('n'), handle.includes('s'));

  // The opposite handle stays fixed in canvas space, including after rotation or reflection.
  const offsetX = horizontal.offset * (shape.flipX ? -1 : 1);
  const offsetY = vertical.offset * (shape.flipY ? -1 : 1);
  const angle = (shape.rotation ?? 0) * Math.PI / 180;
  const nextCenter = {
    x: center.x + offsetX * Math.cos(angle) - offsetY * Math.sin(angle),
    y: center.y + offsetX * Math.sin(angle) + offsetY * Math.cos(angle),
  };
  const flips = {
    flipX: horizontal.crossed ? !shape.flipX : shape.flipX,
    flipY: vertical.crossed ? !shape.flipY : shape.flipY,
  };

  if (shape.type === 'circle') {
    const rx = horizontal.size / 2;
    const ry = vertical.size / 2;
    return { ...shape, ...flips, cx: nextCenter.x, cy: nextCenter.y, rx, ry, r: Math.max(rx, ry) };
  }
  return {
    ...shape, ...flips,
    x: nextCenter.x - horizontal.size / 2,
    y: nextCenter.y - vertical.size / 2,
    width: horizontal.size,
    height: vertical.size,
  };
}
