import type { Layer, Shape } from '../types';

export type ColoringPicture = 'flower' | 'house' | 'rocket';

export function createColoringPicture(picture: ColoringPicture, canvasWidth: number, canvasHeight: number, layer: Layer): Shape[] {
  const scale = Math.min(1, canvasWidth / 420, canvasHeight / 340);
  const x = (canvasWidth - 400 * scale) / 2;
  const y = (canvasHeight - 320 * scale) / 2;
  const groupId = crypto.randomUUID();
  const shapes: Shape[] = [];
  const circle = (cx: number, cy: number, r: number, color: string) => {
    shapes.push({ id: crypto.randomUUID(), groupId, type: 'circle', cx: x + cx * scale, cy: y + cy * scale, r: r * scale, color, layer });
  };
  const rect = (left: number, top: number, width: number, height: number, color: string) => {
    shapes.push({ id: crypto.randomUUID(), groupId, type: 'rect', x: x + left * scale, y: y + top * scale, width: width * scale, height: height * scale, color, layer });
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    shapes.push({ id: crypto.randomUUID(), groupId, type: 'line', x1: x + x1 * scale, y1: y + y1 * scale, x2: x + x2 * scale, y2: y + y2 * scale, color: '#222222', strokeWidth: 6 * scale, layer });
  };
  const outlinedCircle = (cx: number, cy: number, r: number) => {
    circle(cx, cy, r, '#222222');
    circle(cx, cy, r - 5, '#ffffff');
  };
  const outlinedRect = (left: number, top: number, width: number, height: number) => {
    rect(left, top, width, height, '#222222');
    rect(left + 5, top + 5, width - 10, height - 10, '#ffffff');
  };

  if (picture === 'flower') {
    line(200, 190, 200, 310);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      outlinedCircle(200 + Math.cos(angle) * 70, 125 + Math.sin(angle) * 70, 38);
    }
    outlinedCircle(200, 125, 43);
  } else if (picture === 'house') {
    outlinedRect(85, 125, 230, 165);
    line(55, 125, 200, 30);
    line(200, 30, 345, 125);
    outlinedRect(170, 190, 60, 100);
    outlinedRect(110, 150, 45, 45);
    outlinedRect(245, 150, 45, 45);
  } else {
    outlinedCircle(200, 105, 65);
    outlinedRect(135, 105, 130, 140);
    outlinedCircle(200, 150, 30);
    line(135, 205, 95, 270);
    line(95, 270, 135, 255);
    line(265, 205, 305, 270);
    line(305, 270, 265, 255);
    line(165, 250, 200, 310);
    line(200, 310, 235, 250);
  }
  return shapes;
}
