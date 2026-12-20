import catImage from '../assets/cat.png?inline';
import { useRecoloredImage } from '../hooks/useRecoloredImage';
import type { Shape } from '../types';
import { catDefaultColors } from '../utils/shapeColors';

type Cat = Extract<Shape, { type: 'cat' }>;

const originalColors = [
  catDefaultColors.body,
  catDefaultColors.pink,
  catDefaultColors.lilac,
  catDefaultColors.outline,
];

export function CatImage({ shape }: { shape: Cat }) {
  const href = useRecoloredImage(catImage, originalColors, [
    shape.partColors?.['cat-body'] ?? shape.color,
    shape.partColors?.['cat-pink'] ?? catDefaultColors.pink,
    shape.partColors?.['cat-lilac'] ?? catDefaultColors.lilac,
    shape.partColors?.['cat-outline'] ?? catDefaultColors.outline,
  ], 'cat');

  return (
    <image href={href} x={shape.x} y={shape.y} width={shape.width} height={shape.height}
      preserveAspectRatio="none" opacity={shape.opacity ?? 1} />
  );
}
