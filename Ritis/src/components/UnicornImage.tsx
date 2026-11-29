import { useEffect, useMemo, useState } from 'react';
import unicornImage from '../assets/unicorn.png?inline';
import type { Shape } from '../types';
import { unicornDefaultColors } from '../utils/shapeColors';

type Unicorn = Extract<Shape, { type: 'unicorn' }>;

function rgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function UnicornImage({ shape }: { shape: Unicorn }) {
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const body = shape.partColors?.['unicorn-body'] ?? shape.color;
  const pink = shape.partColors?.['unicorn-pink'] ?? unicornDefaultColors.pink;
  const mane = shape.partColors?.['unicorn-mane'] ?? unicornDefaultColors.mane;
  const highlight = shape.partColors?.['unicorn-mane-highlight'] ?? unicornDefaultColors.highlight;
  const horn = shape.partColors?.['unicorn-horn'] ?? unicornDefaultColors.horn;
  const outline = shape.partColors?.['unicorn-brown-details'] ?? unicornDefaultColors.outline;

  useEffect(() => {
    const image = new Image();
    image.onload = () => setSource(image);
    image.onerror = () => console.error('Could not load the unicorn image.');
    image.src = unicornImage;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, []);

  const href = useMemo(() => {
    const palette = [body, pink, mane, highlight, horn, outline];
    const originals = [
      unicornDefaultColors.body,
      unicornDefaultColors.pink,
      unicornDefaultColors.mane,
      unicornDefaultColors.highlight,
      unicornDefaultColors.horn,
      unicornDefaultColors.outline,
    ];
    if (!source || palette.every((color, index) => color.toLowerCase() === originals[index])) return unicornImage;

    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not create an image surface for the unicorn.');
    context.drawImage(source, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const originalRgb = originals.map(rgb);
    const selectedRgb = palette.map(rgb);
    const changed = palette.map((color, index) => color.toLowerCase() !== originals[index]);

    // Match each pixel to the nearest original color and preserve its shading and alpha.
    for (let offset = 0; offset < pixels.data.length; offset += 4) {
      if (pixels.data[offset + 3] === 0) continue;
      let closest = 0;
      let closestDistance = Infinity;
      for (let index = 0; index < originalRgb.length; index += 1) {
        const [red, green, blue] = originalRgb[index];
        const distance = (pixels.data[offset] - red) ** 2
          + (pixels.data[offset + 1] - green) ** 2
          + (pixels.data[offset + 2] - blue) ** 2;
        if (distance < closestDistance) {
          closest = index;
          closestDistance = distance;
        }
      }
      if (!changed[closest]) continue;
      for (let channel = 0; channel < 3; channel += 1) {
        pixels.data[offset + channel] = Math.max(0, Math.min(255,
          pixels.data[offset + channel] + selectedRgb[closest][channel] - originalRgb[closest][channel],
        ));
      }
    }

    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL('image/png');
  }, [source, body, pink, mane, highlight, horn, outline]);

  return (
    <image
      href={href}
      x={shape.x}
      y={shape.y}
      width={shape.width}
      height={shape.height}
      preserveAspectRatio="none"
      opacity={shape.opacity ?? 1}
    />
  );
}
