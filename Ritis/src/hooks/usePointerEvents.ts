// Hanterar ritning, markering, flytt och storleksändring via pekarhändelser.
// Används av App för att uppdatera former och omvandla koordinater till SVG-ytan.
import { useRef, useState } from 'react';
import type { BrushStyle, Layer, ResizeHandle, Shape, StampStyle, Tool } from '../types';
import { eraseShape, fillShape, mirrorShape } from '../utils/creativeTools';
import {
  getShapeRotationCenter,
  getSvgCoords,
  getSvgCoordsFromClient,
  getShapeLocalCoords,
  getDrawnBounds,
  resizeShape,
} from '../utils/geometry';

type BoundedShape = Extract<Shape, { x: number; y: number; width: number; height: number }>;
type ResizableShape = Exclude<Shape, { type: 'line' | 'text' }>;
type BoxHandle = Exclude<ResizeHandle, 'line-start' | 'line-end' | 'rotate'>;

function isBoundedShape(shape: Shape): shape is BoundedShape {
  return 'width' in shape;
}

interface UsePointerProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  color: string;
  penWidth: number;
  shapeOpacity: number;
  setEditingTextId: (id: string | null) => void;
  shapes: Shape[];
  setShapes: React.Dispatch<React.SetStateAction<Shape[]>>;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  selectedIds: string[];
  setSelectedIds: (ids: string[]) => void;
  multiSelect: boolean;
  activeLayer: Layer;
  setActiveLayer: (layer: Layer) => void;
  gridEnabled: boolean;
  gridSize: number;
  brushStyle: BrushStyle;
  stampStyle: StampStyle;
  symmetry: boolean;
  onFillBackground: () => void;
  onActionStart: () => void;
}

function snapValue(value: number, enabled: boolean, gridSize: number): number {
  return enabled ? Math.round(value / gridSize) * gridSize : value;
}

function snapPoint(point: { x: number; y: number }, enabled: boolean, gridSize: number) {
  return {
    x: snapValue(point.x, enabled, gridSize),
    y: snapValue(point.y, enabled, gridSize),
  };
}

export function usePointerEvents({
  tool,
  setTool,
  color,
  penWidth,
  shapeOpacity,
  setEditingTextId,
  shapes,
  setShapes,
  selectedId,
  setSelectedId,
  selectedIds,
  setSelectedIds,
  multiSelect,
  activeLayer,
  setActiveLayer,
  gridEnabled,
  gridSize,
  brushStyle,
  stampStyle,
  symmetry,
  onFillBackground,
  onActionStart,
}: UsePointerProps) {
  const [draftShape, setDraftShape] = useState<Shape | null>(null);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [eraserPoints, setEraserPoints] = useState<Array<{ x: number; y: number }> | null>(null);
  const eraserPointsRef = useRef<Array<{ x: number; y: number }> | null>(null);
  const [symmetryAxis, setSymmetryAxis] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle | null>(null);
  const resizeDragStart = useRef<{ shape: ResizableShape; handle: BoxHandle; pointer: { x: number; y: number } } | null>(null);
  const [rotationDragStart, setRotationDragStart] = useState<{
    pointerAngle: number;
    rotation: number;
    center: { x: number; y: number };
  } | null>(null);

  // Startar ny text direkt eller påbörjar ett ritobjekt som färdigställs när pekaren släpps.
  const handleCanvasPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pos = snapPoint(getSvgCoords(e), gridEnabled, gridSize);
    if (tool !== 'select') onActionStart();
    const axis = (Number(e.currentTarget.dataset.drawingWidth) || e.currentTarget.clientWidth) / 2;
    setSymmetryAxis(axis);
    if (tool === 'fill') {
      onFillBackground();
      return;
    }
    if (tool === 'eraser') {
      e.currentTarget.setPointerCapture(e.pointerId);
      const points = [getSvgCoords(e)];
      eraserPointsRef.current = points;
      setEraserPoints(points);
      setSelectedId(null);
      return;
    }
    if (tool === 'stamp') {
      const size = Math.max(40, penWidth * 5);
      const groupId = stampStyle === 'paw' || stampStyle === 'balloon' || stampStyle === 'hat'
        ? crypto.randomUUID()
        : undefined;
      const base = { color, opacity: shapeOpacity, layer: activeLayer, groupId };
      const stamped: Shape[] = stampStyle === 'paw'
        ? [
          { ...base, id: crypto.randomUUID(), type: 'circle', cx: pos.x, cy: pos.y + size * 0.16, r: size * 0.22 },
          ...[-0.3, -0.1, 0.1, 0.3].map((x) => ({
            ...base, id: crypto.randomUUID(), type: 'circle' as const,
            cx: pos.x + size * x, cy: pos.y - size * (Math.abs(x) > 0.2 ? 0.11 : 0.2), r: size * 0.1,
          })),
        ]
        : stampStyle === 'balloon'
          ? [
            { ...base, id: crypto.randomUUID(), type: 'circle', cx: pos.x, cy: pos.y - size * 0.08, r: size * 0.3, rx: size * 0.3, ry: size * 0.36 },
            { ...base, id: crypto.randomUUID(), type: 'line', x1: pos.x, y1: pos.y + size * 0.28, x2: pos.x + size * 0.06, y2: pos.y + size * 0.52, strokeWidth: Math.max(2, penWidth / 2) },
          ]
          : stampStyle === 'hat'
            ? [
              { ...base, id: crypto.randomUUID(), type: 'rect', x: pos.x - size * 0.28, y: pos.y - size * 0.26, width: size * 0.56, height: size * 0.4 },
              { ...base, id: crypto.randomUUID(), type: 'rect', x: pos.x - size * 0.42, y: pos.y + size * 0.1, width: size * 0.84, height: size * 0.14 },
            ]
            : stampStyle === 'rabbit' || stampStyle === 'cat' || stampStyle === 'dog' || stampStyle === 'unicorn'
              ? [{
                ...base, id: crypto.randomUUID(), type: stampStyle,
                x: pos.x - size / 2, y: pos.y - size / 2, width: size, height: size,
              }]
              : [{
                ...base, id: crypto.randomUUID(), type: stampStyle,
                x: pos.x - size / 2, y: pos.y - size / 2, width: size, height: size,
              }];
      const mirroredGroup = crypto.randomUUID();
      const mirrored = symmetry ? stamped.map((shape) => ({ ...mirrorShape(shape, axis), groupId: groupId ? mirroredGroup : undefined })) : [];
      setShapes((prev) => [...prev, ...stamped, ...mirrored]);
      setSelectedId(null);
      return;
    }
    setStartPos(pos);

    if (tool === 'select') {
      setSelectedId(null);
      return;
    }

    const id = crypto.randomUUID();

    if (tool === 'text') {
      setShapes((prev) => [
        ...prev,
        {
          id,
          type: 'text',
          x: pos.x,
          y: pos.y,
          text: '',
          fontSize: 32,
          fontFamily: 'Arial, sans-serif',
          color,
          opacity: shapeOpacity,
          layer: activeLayer,
        },
      ]);
      setSelectedId(id);
      setEditingTextId(id);
      setTool('select');
      setStartPos(null);
      return;
    }

    if (tool === 'freehand') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDraftShape({
        id,
        type: 'freehand',
        x: pos.x - 0.5,
        y: pos.y - 0.5,
        width: 1,
        height: 1,
        points: [{ x: 0.5, y: 0.5 }],
        strokeWidth: penWidth,
        brushStyle,
        color,
        opacity: shapeOpacity,
        layer: activeLayer,
      });
      setSelectedId(null);
      return;
    }

    setSelectedId(null);

    if (tool === 'rect') {
      setDraftShape({ id, type: 'rect', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'circle') {
      setDraftShape({ id, type: 'circle', cx: pos.x, cy: pos.y, r: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'line') {
      setDraftShape({
        id,
        type: 'line',
        x1: pos.x,
        y1: pos.y,
        x2: pos.x,
        y2: pos.y,
        strokeWidth: penWidth,
        color,
        opacity: shapeOpacity,
        layer: activeLayer,
      });
    } else if (tool === 'heart') {
      setDraftShape({ id, type: 'heart', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'rabbit') {
      setDraftShape({ id, type: 'rabbit', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'cat') {
      setDraftShape({ id, type: 'cat', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'dog') {
      setDraftShape({ id, type: 'dog', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'rainbow') {
      setDraftShape({ id, type: 'rainbow', x: pos.x, y: pos.y, width: 0, height: 0, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'cloud') {
      setDraftShape({ id, type: 'cloud', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'unicorn') {
      setDraftShape({ id, type: 'unicorn', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'sun') {
      setDraftShape({ id, type: 'sun', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'star') {
      setDraftShape({ id, type: 'star', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'gingerbread') {
      setDraftShape({ id, type: 'gingerbread', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'flower') {
      setDraftShape({ id, type: 'flower', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'leaf') {
      setDraftShape({ id, type: 'leaf', x: pos.x, y: pos.y, width: 0, height: 0, color, opacity: shapeOpacity, layer: activeLayer });
    } else if (tool === 'spiderweb') {
      setDraftShape({
        id,
        type: 'spiderweb',
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
        strokeWidth: penWidth,
        color,
        opacity: shapeOpacity,
        layer: activeLayer,
      });
    }
  };

  const handleShapePointerDown = (e: React.PointerEvent<SVGElement>, id: string) => {
    if (tool === 'fill') {
      e.stopPropagation();
      onActionStart();
      setShapes((prev) => prev.map((shape) => shape.id === id ? fillShape(shape, color) : shape));
      return;
    }
    if (tool !== 'select') return;
    e.stopPropagation();

    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pointerPosition = getSvgCoordsFromClient(svg, e.clientX, e.clientY);

    const selectedShape = shapes.find((shape) => shape.id === id);
    if (!selectedShape) return;
    const clickedIds = selectedShape.groupId
      ? shapes.filter((shape) => shape.groupId === selectedShape.groupId).map((shape) => shape.id)
      : [id];
    const additive = e.shiftKey || multiSelect;
    const nextIds = additive
      ? clickedIds.every((clickedId) => selectedIds.includes(clickedId))
        ? selectedIds.filter((selected) => !clickedIds.includes(selected))
        : [...new Set([...selectedIds, ...clickedIds])]
      : clickedIds;
    setSelectedIds(nextIds);
    if (selectedShape?.layer) setActiveLayer(selectedShape.layer);
    if (additive || nextIds.length === 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setStartPos(snapPoint(pointerPosition, gridEnabled, gridSize));
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<SVGElement>,
    id: string,
    handle: ResizeHandle,
  ) => {
    if (tool !== 'select') return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const svg = e.currentTarget.ownerSVGElement;
    if (!svg) return;
    const pointerPosition = getSvgCoordsFromClient(svg, e.clientX, e.clientY);

    setSelectedId(id);
    setResizeHandle(handle);
    setIsDragging(false);
    const selectedShape = shapes.find((shape) => shape.id === id);
    resizeDragStart.current = selectedShape && selectedShape.type !== 'line' && selectedShape.type !== 'text'
      && handle !== 'line-start' && handle !== 'line-end' && handle !== 'rotate'
      ? { shape: selectedShape, handle, pointer: snapPoint(pointerPosition, gridEnabled, gridSize) }
      : null;
    if (handle === 'rotate' && selectedShape) {
      const center = getShapeRotationCenter(selectedShape);
      setRotationDragStart({
        pointerAngle: Math.atan2(pointerPosition.y - center.y, pointerPosition.x - center.x),
        rotation: selectedShape.rotation ?? 0,
        center,
      });
    } else {
      setRotationDragStart(null);
    }
    setStartPos(snapPoint(pointerPosition, gridEnabled, gridSize));
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (eraserPointsRef.current) {
      const pos = getSvgCoords(e);
      const last = eraserPointsRef.current[eraserPointsRef.current.length - 1];
      if (Math.hypot(pos.x - last.x, pos.y - last.y) >= 1) {
        const points = [...eraserPointsRef.current, pos];
        eraserPointsRef.current = points;
        setEraserPoints(points);
      }
      return;
    }
    if (!startPos) return;
    if (e.buttons === 0 && (isDragging || resizeHandle)) {
      setStartPos(null);
      setIsDragging(false);
      setResizeHandle(null);
      setRotationDragStart(null);
      resizeDragStart.current = null;
      return;
    }
    const pos = snapPoint(getSvgCoords(e), gridEnabled, gridSize);

    if (tool === 'select' && resizeHandle === 'rotate' && selectedId && rotationDragStart) {
      const pointer = getSvgCoords(e);
      const pointerAngle = Math.atan2(
        pointer.y - rotationDragStart.center.y,
        pointer.x - rotationDragStart.center.x,
      );
      const rotation = (
        rotationDragStart.rotation
        + (pointerAngle - rotationDragStart.pointerAngle) * 180 / Math.PI
        + 360
      ) % 360;
      setShapes((prev) => prev.map((shape) => (
        shape.id === selectedId ? { ...shape, rotation } : shape
      )));
      return;
    }

    if (tool === 'select' && isDragging && selectedId) {
      const dx = pos.x - startPos.x;
      const dy = pos.y - startPos.y;

      // Samma förflyttning tillämpas på alla punkter i linjer, inte bara på deras första punkt.
      setShapes((prev) =>
        prev.map((shape) => {
          if (!selectedIds.includes(shape.id)) return shape;
          if (shape.type === 'line') {
            return {
              ...shape,
              x1: shape.x1 + dx,
              y1: shape.y1 + dy,
              x2: shape.x2 + dx,
              y2: shape.y2 + dy,
            };
          }
          if (shape.type === 'text') {
            return { ...shape, x: shape.x + dx, y: shape.y + dy };
          }
          if (isBoundedShape(shape)) {
            return { ...shape, x: shape.x + dx, y: shape.y + dy };
          }
          return { ...shape, cx: shape.cx + dx, cy: shape.cy + dy };
        })
      );
      setStartPos(pos);
      return;
    }

    if (tool === 'select' && resizeHandle && selectedId) {
      if (resizeDragStart.current) {
        const { shape, handle, pointer } = resizeDragStart.current;
        const resized = resizeShape(shape, handle, pointer, pos);
        setShapes((prev) => prev.map((current) => current.id === selectedId ? resized : current));
        return;
      }
      const activeShape = shapes.find((shape) => shape.id === selectedId);
      const resizePos = activeShape ? getShapeLocalCoords(pos, activeShape) : pos;
      setShapes((prev) =>
        prev.map((shape) => {
          if (shape.id !== selectedId) return shape;
          if (shape.type === 'line') {
            if (resizeHandle === 'line-start') return { ...shape, x1: resizePos.x, y1: resizePos.y };
            if (resizeHandle === 'line-end') return { ...shape, x2: resizePos.x, y2: resizePos.y };
          }
          return shape;
        }),
      );
      setStartPos(pos);
      return;
    }

    // Uppdaterar förhandsvisningen medan ett nytt objekt ritas.
    if (!draftShape) return;
    if (draftShape.type === 'freehand') {
      // Frihandspunkterna normaliseras mot objektets ruta så att strecket kan flyttas och storleksändras.
      const points = draftShape.points.map((point) => ({
        x: draftShape.x + point.x * draftShape.width,
        y: draftShape.y + point.y * draftShape.height,
      }));
      const lastPoint = points[points.length - 1];
      if (lastPoint && Math.hypot(pos.x - lastPoint.x, pos.y - lastPoint.y) < 1) return;

      points.push(pos);
      const minX = Math.min(...points.map((point) => point.x));
      const minY = Math.min(...points.map((point) => point.y));
      const width = Math.max(...points.map((point) => point.x)) - minX;
      const height = Math.max(...points.map((point) => point.y)) - minY;
      const normalizedWidth = Math.max(width, 1);
      const normalizedHeight = Math.max(height, 1);

      setDraftShape({
        ...draftShape,
        x: minX,
        y: minY,
        width: normalizedWidth,
        height: normalizedHeight,
        points: points.map((point) => ({
          x: (point.x - minX) / normalizedWidth,
          y: (point.y - minY) / normalizedHeight,
        })),
      });
    } else if (draftShape.type === 'line') {
      setDraftShape({ ...draftShape, x2: pos.x, y2: pos.y });
    } else if (isBoundedShape(draftShape)) {
      setDraftShape({
        ...draftShape,
        ...getDrawnBounds(startPos, pos),
      });
    } else if (draftShape.type === 'circle') {
      // Cirkeln börjar med lika radier och kan därefter göras elliptisk med storlekshandtagen.
      const r = Math.hypot(pos.x - startPos.x, pos.y - startPos.y);
      setDraftShape({ ...draftShape, r, rx: r, ry: r });
    }
  };

  const handlePointerUp = () => {
    if (eraserPointsRef.current) {
      const points = eraserPointsRef.current;
      setShapes((prev) => prev.map((shape) => eraseShape(shape, points, penWidth)));
      eraserPointsRef.current = null;
      setEraserPoints(null);
    }
    // Lägg till hela det sammanhängande draget som ett objekt i ritningens tillstånd.
    if (draftShape) {
      const mirror = symmetry ? mirrorShape(draftShape, symmetryAxis) : null;
      setShapes((prev) => mirror ? [...prev, draftShape, mirror] : [...prev, draftShape]);
      setDraftShape(null);
    }
    setStartPos(null);
    setIsDragging(false);
    setResizeHandle(null);
    setRotationDragStart(null);
    resizeDragStart.current = null;
  };

  const handleCanvasPointerLeave = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((draftShape?.type === 'freehand' || eraserPointsRef.current) && e.buttons === 0) {
      handlePointerUp();
    }
  };

  return {
    draftShape,
    mirroredDraft: draftShape && symmetry ? mirrorShape(draftShape, symmetryAxis, `preview-${draftShape.id}`) : null,
    eraserPoints,
    handleCanvasPointerDown,
    handleShapePointerDown,
    handleResizePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleCanvasPointerLeave,
  };
}
