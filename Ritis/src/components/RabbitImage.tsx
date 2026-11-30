import rabbitImage from '../assets/rabbit.png?inline';
import { useRecoloredImage } from '../hooks/useRecoloredImage';
import type { Shape } from '../types';
import { rabbitDefaultColors } from '../utils/shapeColors';

type Rabbit = Extract<Shape, { type: 'rabbit' }>;

const originalColors = [
  rabbitDefaultColors.body,
  rabbitDefaultColors.pink,
  rabbitDefaultColors.lilac,
  rabbitDefaultColors.outline,
];

export function RabbitImage({ shape }: { shape: Rabbit }) {
  const href = useRecoloredImage(rabbitImage, originalColors, [
    shape.partColors?.['rabbit-body'] ?? shape.color,
    shape.partColors?.['rabbit-pink'] ?? rabbitDefaultColors.pink,
    shape.partColors?.['rabbit-lilac'] ?? rabbitDefaultColors.lilac,
    shape.partColors?.['rabbit-outline'] ?? rabbitDefaultColors.outline,
  ], 'rabbit');

  return (
    <image href={href} x={shape.x} y={shape.y} width={shape.width} height={shape.height}
      preserveAspectRatio="none" opacity={shape.opacity ?? 1} />
  );
}
