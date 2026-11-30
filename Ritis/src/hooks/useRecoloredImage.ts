import { useEffect, useMemo, useState } from 'react';

function rgb(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

export function useRecoloredImage(imageUrl: string, originalColors: readonly string[], colors: readonly string[], description: string) {
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const colorKey = colors.join(',');

  useEffect(() => {
    const image = new Image();
    image.onload = () => setSource(image);
    image.onerror = () => console.error(`Could not load the ${description} image.`);
    image.src = imageUrl;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [imageUrl, description]);

  return useMemo(() => {
    const palette = colorKey.split(',');
    if (!source || palette.every((color, index) => color.toLowerCase() === originalColors[index])) return imageUrl;

    const canvas = document.createElement('canvas');
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error(`Could not create an image surface for the ${description}.`);
    context.drawImage(source, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const originalRgb = originalColors.map(rgb);
    const selectedRgb = palette.map(rgb);
    const changed = palette.map((color, index) => color.toLowerCase() !== originalColors[index]);

    // Keep shading and transparency while mapping pixels to the nearest original color.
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
  }, [source, imageUrl, originalColors, colorKey, description]);
}
