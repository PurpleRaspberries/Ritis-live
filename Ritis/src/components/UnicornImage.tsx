import unicornImage from '../assets/unicorn.png?inline';
import { useRecoloredImage } from '../hooks/useRecoloredImage';
import type { Shape } from '../types';
import { unicornDefaultColors } from '../utils/shapeColors';

type Unicorn = Extract<Shape, { type: 'unicorn' }>;

const originalColors = [
  unicornDefaultColors.body,
  unicornDefaultColors.pink,
  unicornDefaultColors.mane,
  unicornDefaultColors.highlight,
  unicornDefaultColors.horn,
  unicornDefaultColors.outline,
];

export function UnicornImage({ shape }: { shape: Unicorn }) {
  const href = useRecoloredImage(unicornImage, originalColors, [
    shape.partColors?.['unicorn-body'] ?? shape.color,
    shape.partColors?.['unicorn-pink'] ?? unicornDefaultColors.pink,
    shape.partColors?.['unicorn-mane'] ?? unicornDefaultColors.mane,
    shape.partColors?.['unicorn-mane-highlight'] ?? unicornDefaultColors.highlight,
    shape.partColors?.['unicorn-horn'] ?? unicornDefaultColors.horn,
    shape.partColors?.['unicorn-brown-details'] ?? unicornDefaultColors.outline,
  ], 'unicorn');

  return (
    <image href={href} x={shape.x} y={shape.y} width={shape.width} height={shape.height}
      preserveAspectRatio="none" opacity={shape.opacity ?? 1} />
  );
}
