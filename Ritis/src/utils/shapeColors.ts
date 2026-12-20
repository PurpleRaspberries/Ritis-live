import type { Shape, ShapeColorPartKey } from '../types';

export interface ShapeColorPart {
  key: ShapeColorPartKey;
  color: string;
}

export const rabbitDefaultColors = {
  body: '#fcfcfc',
  pink: '#fc8dbd',
  lilac: '#deb0fa',
  outline: '#5e035f',
};

export const catDefaultColors = {
  body: '#fcfcfc',
  pink: '#fb92c4',
  lilac: '#d89af8',
  outline: '#590359',
};

export const dogDefaultColors = {
  body: '#fcb760',
  light: '#fce8c8',
  pink: '#f8809a',
  outline: '#59044d',
};

export const unicornDefaultColors = {
  body: '#fbfbfb',
  pink: '#f77fc9',
  mane: '#c080f0',
  highlight: '#4be0dc',
  horn: '#ffd000',
  outline: '#580060',
};

export const rainbowColorPartKeys: ShapeColorPartKey[] = [
  'rainbow-band-1',
  'rainbow-band-2',
  'rainbow-band-3',
  'rainbow-band-4',
  'rainbow-band-5',
  'rainbow-band-6',
  'rainbow-band-7',
];

export const rainbowDefaultColors = [
  '#ef4444',
  '#f97316',
  '#facc15',
  '#22c55e',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
];

export function getShapeColorParts(shape: Shape): ShapeColorPart[] {
  const defaultParts: Array<[ShapeColorPartKey, string]> = (() => {
    switch (shape.type) {
      case 'rabbit':
        return [
          ['rabbit-body', shape.color],
          ['rabbit-pink', rabbitDefaultColors.pink],
          ['rabbit-lilac', rabbitDefaultColors.lilac],
          ['rabbit-outline', rabbitDefaultColors.outline],
        ];
      case 'cat':
        return [
          ['cat-body', shape.color],
          ['cat-pink', catDefaultColors.pink],
          ['cat-lilac', catDefaultColors.lilac],
          ['cat-outline', catDefaultColors.outline],
        ];
      case 'dog':
        return [
          ['dog-body', shape.color],
          ['dog-light', dogDefaultColors.light],
          ['dog-pink', dogDefaultColors.pink],
          ['dog-outline', dogDefaultColors.outline],
        ];
      case 'sun':
        return [['sun-rays', shape.color], ['sun-center', shape.color]];
      case 'gingerbread':
        return [
          ['gingerbread-body', shape.color],
          ['gingerbread-outline', '#92400e'],
          ['gingerbread-eyes', '#fff7ed'],
          ['gingerbread-button-red', '#ef4444'],
          ['gingerbread-button-green', '#22c55e'],
        ];
      case 'flower':
        return [['flower-petals', shape.color], ['flower-center', '#facc15']];
      case 'leaf':
        return [
          ['leaf-body', shape.color],
          ['leaf-outline', '#166534'],
          ['leaf-veins', '#166534'],
        ];
      case 'rainbow':
        return rainbowColorPartKeys.map((key, index) => [key, rainbowDefaultColors[index]]);
      case 'unicorn':
        return [
          ['unicorn-body', shape.color],
          ['unicorn-pink', unicornDefaultColors.pink],
          ['unicorn-mane', unicornDefaultColors.mane],
          ['unicorn-mane-highlight', unicornDefaultColors.highlight],
          ['unicorn-horn', unicornDefaultColors.horn],
          ['unicorn-brown-details', unicornDefaultColors.outline],
        ];
      default:
        return [];
    }
  })();

  return defaultParts.map(([key, defaultColor]) => ({
    key,
    color: shape.partColors?.[key] ?? defaultColor,
  }));
}
