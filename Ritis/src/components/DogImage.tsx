import dogImage from '../assets/dog.png?inline';
import { useRecoloredImage } from '../hooks/useRecoloredImage';
import type { Shape } from '../types';
import { dogDefaultColors } from '../utils/shapeColors';

type Dog = Extract<Shape, { type: 'dog' }>;

const originalColors = [
  dogDefaultColors.body,
  dogDefaultColors.light,
  dogDefaultColors.pink,
  dogDefaultColors.outline,
  '#fcfcfc',
];

export function DogImage({ shape }: { shape: Dog }) {
  const href = useRecoloredImage(dogImage, originalColors, [
    shape.partColors?.['dog-body'] ?? shape.color,
    shape.partColors?.['dog-light'] ?? dogDefaultColors.light,
    shape.partColors?.['dog-pink'] ?? dogDefaultColors.pink,
    shape.partColors?.['dog-outline'] ?? dogDefaultColors.outline,
    '#fcfcfc',
  ], 'dog');

  return (
    <image href={href} x={shape.x} y={shape.y} width={shape.width} height={shape.height}
      preserveAspectRatio="none" opacity={shape.opacity ?? 1} />
  );
}
