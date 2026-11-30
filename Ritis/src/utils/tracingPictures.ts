import type { Layer, Shape } from '../types';

export const tracingPictures = [
  { picture: 'heart', icon: '❤️' },
  { picture: 'star', icon: '⭐' },
  { picture: 'house', icon: '🏠' },
  { picture: 'fish', icon: '🐟' },
  { picture: 'flower', icon: '🌼' },
] as const;

export type TracingPicture = typeof tracingPictures[number]['picture'];
type Point = [number, number];

const pictures: Record<TracingPicture, Point[][]> = {
  heart: [[
    [320, 133], [270, 69], [188, 69], [139, 102], [123, 163], [139, 225],
    [183, 282], [245, 338], [320, 401], [395, 338], [457, 282], [501, 225],
    [517, 163], [501, 102], [452, 69], [370, 69], [320, 133],
  ]],
  star: [([
    [320, 35], [365, 169], [505, 169], [392, 253], [435, 389],
    [320, 306], [205, 389], [248, 253], [135, 169], [275, 169], [320, 35],
  ] satisfies Point[]).flatMap((point) => [point, point])],
  house: [
    [[140, 210], [140, 210], [320, 55], [320, 55], [500, 210], [500, 210], [470, 210], [470, 405], [470, 405], [170, 405], [170, 405], [170, 210], [140, 210]],
    [[270, 405], [270, 405], [270, 285], [270, 285], [370, 285], [370, 285], [370, 405]],
    [[208, 235], [208, 235], [258, 235], [258, 235], [258, 285], [258, 285], [208, 285], [208, 285], [208, 235]],
    [[382, 235], [382, 235], [432, 235], [432, 235], [432, 285], [432, 285], [382, 285], [382, 285], [382, 235]],
  ],
  fish: [
    [[180, 230], [215, 165], [285, 126], [370, 126], [445, 160], [493, 230], [445, 300], [370, 334], [285, 334], [215, 295], [180, 230]],
    [[180, 230], [110, 150], [110, 150], [110, 310], [110, 310], [180, 230]],
    [[410, 195], [420, 185], [430, 195], [420, 205], [410, 195]],
    [[287, 155], [265, 230], [287, 305]],
  ],
  flower: [
    Array.from({ length: 97 }, (_, index): Point => {
      const angle = index * Math.PI * 2 / 96;
      const radius = 78 + 25 * Math.cos(8 * angle);
      return [320 + radius * Math.cos(angle), 180 + radius * Math.sin(angle)];
    }),
    Array.from({ length: 25 }, (_, index): Point => {
      const angle = index * Math.PI * 2 / 24;
      return [320 + 27 * Math.cos(angle), 180 + 27 * Math.sin(angle)];
    }),
    [[320, 283], [320, 415]],
    [[320, 345], [290, 307], [240, 318], [255, 355], [320, 370]],
    [[320, 335], [355, 300], [400, 310], [385, 345], [320, 360]],
  ],
};

export function createTracingPicture(picture: TracingPicture, canvasWidth: number, canvasHeight: number, layer: Layer): Shape[] {
  const allPoints = pictures[picture].flat();
  const left = Math.min(...allPoints.map(([x]) => x));
  const right = Math.max(...allPoints.map(([x]) => x));
  const top = Math.min(...allPoints.map(([, y]) => y));
  const bottom = Math.max(...allPoints.map(([, y]) => y));
  const scale = Math.min(1.2, canvasWidth * 0.84 / (right - left), canvasHeight * 0.82 / (bottom - top));
  const offsetX = canvasWidth / 2 - (left + right) * scale / 2;
  const offsetY = canvasHeight / 2 - (top + bottom) * scale / 2;
  const groupId = crypto.randomUUID();

  return pictures[picture].map((points) => {
    const minX = Math.min(...points.map(([x]) => x));
    const minY = Math.min(...points.map(([, y]) => y));
    const width = Math.max(1, Math.max(...points.map(([x]) => x)) - minX);
    const height = Math.max(1, Math.max(...points.map(([, y]) => y)) - minY);
    return {
      id: crypto.randomUUID(), groupId, traceGuide: true, type: 'freehand',
      x: offsetX + minX * scale, y: offsetY + minY * scale,
      width: width * scale, height: height * scale,
      points: points.map(([x, y]) => ({ x: (x - minX) / width, y: (y - minY) / height })),
      color: '#64748b', strokeWidth: Math.max(2.5, 4 * scale), brushStyle: 'dots', layer,
    };
  });
}
