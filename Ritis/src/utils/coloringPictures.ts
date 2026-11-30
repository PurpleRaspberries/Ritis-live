import type { Layer, Shape } from '../types';

export const coloringPictures = [
  { picture: 'flower', icon: '🌼' },
  { picture: 'house', icon: '🏠' },
  { picture: 'rocket', icon: '🚀' },
  { picture: 'butterfly', icon: '🦋' },
  { picture: 'fish', icon: '🐟' },
  { picture: 'car', icon: '🚗' },
  { picture: 'dinosaur', icon: '🦕' },
] as const;

export type ColoringPicture = typeof coloringPictures[number]['picture'];

export function createColoringPicture(picture: ColoringPicture, canvasWidth: number, canvasHeight: number, layer: Layer): Shape[] {
  const scale = Math.min(1, canvasWidth / 700, canvasHeight / 540);
  const x = (canvasWidth - 640 * scale) / 2;
  const y = (canvasHeight - 480 * scale) / 2;
  const groupId = crypto.randomUUID();
  const shapes: Shape[] = [];
  const dark = '#222222';
  const white = '#ffffff';
  const ellipse = (cx: number, cy: number, rx: number, ry: number, color: string, rotation = 0) => {
    shapes.push({
      id: crypto.randomUUID(), groupId, type: 'circle', cx: x + cx * scale, cy: y + cy * scale,
      r: Math.max(rx, ry) * scale, rx: rx * scale, ry: ry * scale, rotation, color, layer,
    });
  };
  const rect = (left: number, top: number, width: number, height: number, color: string, rotation = 0) => {
    shapes.push({
      id: crypto.randomUUID(), groupId, type: 'rect', x: x + left * scale, y: y + top * scale,
      width: width * scale, height: height * scale, rotation, color, layer,
    });
  };
  const figure = (type: 'heart' | 'star' | 'cloud', left: number, top: number, width: number, height: number, color: string, rotation = 0) => {
    shapes.push({
      id: crypto.randomUUID(), groupId, type, x: x + left * scale, y: y + top * scale,
      width: width * scale, height: height * scale, rotation, color, layer,
    });
  };
  const line = (x1: number, y1: number, x2: number, y2: number, width = 5) => {
    shapes.push({
      id: crypto.randomUUID(), groupId, type: 'line', x1: x + x1 * scale, y1: y + y1 * scale,
      x2: x + x2 * scale, y2: y + y2 * scale, color: dark, strokeWidth: width * scale, layer,
    });
  };
  const outlinedEllipse = (cx: number, cy: number, rx: number, ry: number, rotation = 0) => {
    ellipse(cx, cy, rx, ry, dark, rotation);
    ellipse(cx, cy, rx - 6, ry - 6, white, rotation);
  };
  const outlinedRect = (left: number, top: number, width: number, height: number, rotation = 0) => {
    rect(left, top, width, height, dark, rotation);
    rect(left + 6, top + 6, width - 12, height - 12, white, rotation);
  };
  const drawWindow = (left: number, top: number) => {
    rect(left, top, 77, 75, dark);
    for (const dx of [6, 40]) {
      for (const dy of [6, 40]) rect(left + dx, top + dy, 31, 29, white);
    }
  };
  const outlinedFigure = (type: 'heart' | 'star' | 'cloud', left: number, top: number, width: number, height: number, rotation = 0) => {
    figure(type, left, top, width, height, dark, rotation);
    figure(type, left + 6, top + 6, width - 12, height - 12, white, rotation);
  };
  const smile = (cx: number, cy: number) => {
    line(cx - 18, cy, cx - 9, cy + 7, 4);
    line(cx - 9, cy + 7, cx + 9, cy + 7, 4);
    line(cx + 9, cy + 7, cx + 18, cy, 4);
  };

  if (picture === 'flower') {
    outlinedFigure('cloud', 45, 50, 125, 70);
    outlinedFigure('cloud', 470, 55, 125, 70);
    outlinedEllipse(266, 318, 64, 28, 35);
    outlinedEllipse(374, 318, 64, 28, -35);
    outlinedRect(307, 245, 26, 132);
    outlinedRect(250, 356, 140, 101);
    outlinedRect(235, 345, 170, 30);
    outlinedFigure('heart', 299, 388, 42, 42);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      outlinedEllipse(320 + Math.cos(angle) * 90, 172 + Math.sin(angle) * 90, 52, 34, i * 45);
    }
    outlinedEllipse(320, 172, 58, 58);
    ellipse(300, 160, 6, 8, dark);
    ellipse(340, 160, 6, 8, dark);
    smile(320, 188);
  } else if (picture === 'house') {
    outlinedFigure('cloud', 35, 40, 120, 65);
    outlinedFigure('cloud', 485, 45, 120, 65);
    outlinedRect(395, 75, 38, 98);
    outlinedRect(215, 105, 210, 210, 45);
    outlinedRect(170, 207, 300, 210);
    drawWindow(195, 240);
    drawWindow(368, 240);
    outlinedRect(286, 299, 68, 118);
    ellipse(340, 357, 5, 5, dark);
    outlinedFigure('heart', 301, 239, 38, 38);
    line(45, 420, 595, 420);
    outlinedEllipse(104, 391, 35, 23);
    outlinedEllipse(536, 391, 35, 23);
  } else if (picture === 'rocket') {
    outlinedFigure('star', 68, 65, 65, 65);
    outlinedFigure('star', 500, 60, 75, 75);
    outlinedFigure('star', 95, 290, 48, 48);
    outlinedFigure('star', 510, 300, 48, 48);
    outlinedFigure('heart', 271, 344, 98, 115);
    outlinedEllipse(234, 295, 53, 95, 38);
    outlinedEllipse(406, 295, 53, 95, -38);
    outlinedEllipse(320, 223, 100, 175);
    outlinedEllipse(320, 224, 52, 52);
    outlinedEllipse(320, 224, 25, 25);
    outlinedFigure('star', 297, 290, 46, 46);
    outlinedRect(280, 361, 80, 31);
    ellipse(320, 123, 8, 8, dark);
  } else if (picture === 'butterfly') {
    line(309, 125, 268, 66);
    line(331, 125, 372, 66);
    outlinedEllipse(267, 65, 13, 13);
    outlinedEllipse(373, 65, 13, 13);
    outlinedEllipse(225, 175, 118, 85, 25);
    outlinedEllipse(415, 175, 118, 85, -25);
    outlinedEllipse(237, 315, 95, 78, -25);
    outlinedEllipse(403, 315, 95, 78, 25);
    outlinedEllipse(215, 168, 37, 37);
    outlinedEllipse(425, 168, 37, 37);
    outlinedEllipse(229, 319, 29, 29);
    outlinedEllipse(411, 319, 29, 29);
    outlinedEllipse(320, 250, 42, 139);
    outlinedEllipse(320, 135, 44, 44);
    ellipse(305, 126, 5, 7, dark);
    ellipse(335, 126, 5, 7, dark);
    smile(320, 144);
    outlinedEllipse(320, 218, 26, 18);
    outlinedEllipse(320, 265, 26, 18);
    outlinedEllipse(320, 312, 22, 18);
  } else if (picture === 'fish') {
    outlinedEllipse(165, 190, 80, 39, -28);
    outlinedEllipse(165, 285, 80, 39, 28);
    outlinedEllipse(302, 151, 92, 40, -20);
    outlinedEllipse(302, 326, 90, 40, 20);
    outlinedEllipse(330, 238, 170, 110);
    outlinedEllipse(432, 210, 27, 27);
    ellipse(440, 210, 9, 9, dark);
    line(477, 255, 493, 255);
    line(477, 268, 493, 268);
    outlinedEllipse(270, 208, 15, 15);
    outlinedEllipse(270, 263, 15, 15);
    outlinedEllipse(320, 235, 18, 30);
    outlinedEllipse(368, 235, 18, 30);
    outlinedEllipse(525, 175, 18, 18);
    outlinedEllipse(554, 125, 25, 25);
    outlinedEllipse(515, 76, 15, 15);
    line(100, 421, 555, 421);
    line(150, 420, 135, 370);
    line(150, 420, 172, 365);
    line(470, 420, 451, 366);
    line(470, 420, 489, 375);
  } else if (picture === 'car') {
    outlinedFigure('cloud', 65, 50, 130, 70);
    outlinedFigure('cloud', 460, 45, 120, 65);
    outlinedRect(202, 145, 236, 145);
    outlinedRect(220, 162, 85, 72);
    outlinedRect(335, 162, 85, 72);
    outlinedRect(100, 244, 440, 116);
    outlinedRect(286, 257, 68, 103);
    line(299, 276, 318, 276);
    outlinedEllipse(173, 357, 54, 54);
    outlinedEllipse(467, 357, 54, 54);
    outlinedEllipse(173, 357, 23, 23);
    outlinedEllipse(467, 357, 23, 23);
    outlinedEllipse(126, 285, 17, 17);
    outlinedEllipse(514, 285, 17, 17);
    line(55, 413, 585, 413);
    line(275, 432, 365, 432, 4);
  } else if (picture === 'dinosaur') {
    outlinedFigure('cloud', 54, 45, 125, 65);
    outlinedFigure('cloud', 460, 48, 120, 65);
    outlinedEllipse(140, 285, 100, 36, -22);
    for (const cx of [215, 270, 325, 380]) outlinedEllipse(cx, 205, 26, 40);
    outlinedEllipse(230, 355, 37, 72);
    outlinedEllipse(345, 355, 37, 72);
    outlinedEllipse(405, 250, 48, 115, 15);
    outlinedEllipse(300, 277, 170, 97);
    outlinedEllipse(449, 168, 80, 62);
    outlinedEllipse(466, 155, 18, 18);
    ellipse(471, 155, 7, 7, dark);
    line(470, 194, 496, 194, 4);
    outlinedEllipse(240, 266, 17, 17);
    outlinedEllipse(292, 292, 20, 20);
    outlinedEllipse(342, 255, 15, 15);
    line(60, 426, 580, 426);
  }
  return shapes;
}
