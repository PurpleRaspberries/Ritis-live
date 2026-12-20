// Ritar canvasens bakgrund, former och redigeringshandtag i SVG.
// Tar emot data och pekarhändelser från App och skickar textändringar tillbaka.
import React from 'react';
import type { ResizeHandle, Shape, ShapeColorPartKey, Tool } from '../types';
import { translations, type Language } from '../i18n';
import { getShapeColorParts, rainbowColorPartKeys, rainbowDefaultColors } from '../utils/shapeColors';
import { getShapeRotationCenter } from '../utils/geometry';
import { isClosedFreehand, shapeBounds } from '../utils/creativeTools';
import { UnicornImage } from './UnicornImage';
import { RabbitImage } from './RabbitImage';
import { CatImage } from './CatImage';
import { DogImage } from './DogImage';

interface CanvasProps {
  shapes: Shape[];
  selectedId: string | null;
  selectedIds: string[];
  editingTextId: string | null;
  setEditingTextId: (id: string | null) => void;
  tool: Tool;
  language: Language;
  backgroundColor: string;
  gridEnabled: boolean;
  gridSize: number;
  symmetry: boolean;
  svgRef: React.Ref<SVGSVGElement>;
  onTextChange: (id: string, text: string) => void;
  onCanvasPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
  onShapePointerDown: (e: React.PointerEvent<SVGElement>, id: string) => void;
  onResizePointerDown: (e: React.PointerEvent<SVGElement>, id: string, handle: ResizeHandle) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp: () => void;
  onPointerLeave: (e: React.PointerEvent<SVGSVGElement>) => void;
}

const SelectionCountContext = React.createContext(0);

function createHeartPath(x: number, y: number, w: number, h: number): string {
  const topCurveHeight = h * 0.3;
  return [
    `M ${x + w / 2} ${y + topCurveHeight}`,
    `C ${x + w / 2} ${y}, ${x} ${y}, ${x} ${y + topCurveHeight}`,
    `C ${x} ${y + (h + topCurveHeight) / 2}, ${x + w / 2} ${y + (h + topCurveHeight) / 1.35}, ${x + w / 2} ${y + h}`,
    `C ${x + w / 2} ${y + (h + topCurveHeight) / 1.35}, ${x + w} ${y + (h + topCurveHeight) / 2}, ${x + w} ${y + topCurveHeight}`,
    `C ${x + w} ${y}, ${x + w / 2} ${y}, ${x + w / 2} ${y + topCurveHeight}`,
    'Z',
  ].join(' ');
}

function createCloudPath(x: number, y: number, w: number, h: number): string {
  const sx = w / 100;
  const sy = h / 100;
  const p = (px: number, py: number) => `${x + px * sx} ${y + py * sy}`;
  return [
    `M ${p(24, 74)}`,
    `C ${p(11, 74)}, ${p(5, 65)}, ${p(5, 54)}`,
    `C ${p(5, 43)}, ${p(13, 35)}, ${p(25, 35)}`,
    `C ${p(24, 20)}, ${p(39, 11)}, ${p(53, 16)}`,
    `C ${p(61, 2)}, ${p(82, 7)}, ${p(84, 25)}`,
    `C ${p(97, 26)}, ${p(100, 38)}, ${p(97, 48)}`,
    `C ${p(100, 58)}, ${p(98, 74)}, ${p(84, 74)}`,
    `Z`,
  ].join(' ');
}

function createStarPath(x: number, y: number, width: number, height: number): string {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + index * Math.PI / 5;
    const radius = index % 2 === 0 ? 0.5 : 0.23;
    const pointX = centerX + Math.cos(angle) * width * radius;
    const pointY = centerY + Math.sin(angle) * height * radius;
    return `${index === 0 ? 'M' : 'L'} ${pointX} ${pointY}`;
  });
  return `${points.join(' ')} Z`;
}

function createGingerbreadPath(x: number, y: number, width: number, height: number): string {
  const sx = width / 100;
  const sy = height / 100;
  const p = (px: number, py: number) => `${x + px * sx} ${y + py * sy}`;
  return [
    `M ${p(50, 4)}`,
    `C ${p(37, 4)}, ${p(28, 14)}, ${p(28, 27)}`,
    `C ${p(28, 34)}, ${p(32, 40)}, ${p(38, 44)}`,
    `L ${p(27, 47)}`,
    `C ${p(19, 49)}, ${p(13, 55)}, ${p(12, 62)}`,
    `C ${p(11, 68)}, ${p(16, 72)}, ${p(21, 69)}`,
    `L ${p(31, 60)} L ${p(34, 75)} L ${p(25, 89)}`,
    `C ${p(21, 95)}, ${p(30, 101)}, ${p(35, 95)}`,
    `L ${p(49, 78)} L ${p(51, 78)} L ${p(65, 95)}`,
    `C ${p(70, 101)}, ${p(79, 95)}, ${p(75, 89)}`,
    `L ${p(66, 75)} L ${p(69, 60)} L ${p(79, 69)}`,
    `C ${p(84, 72)}, ${p(89, 68)}, ${p(88, 62)}`,
    `C ${p(87, 55)}, ${p(81, 49)}, ${p(73, 47)}`,
    `L ${p(62, 44)}`,
    `C ${p(68, 40)}, ${p(72, 34)}, ${p(72, 27)}`,
    `C ${p(72, 14)}, ${p(63, 4)}, ${p(50, 4)} Z`,
  ].join(' ');
}

function createLeafPath(x: number, y: number, width: number, height: number): string {
  const sx = width / 100;
  const sy = height / 100;
  const p = (px: number, py: number) => `${x + px * sx} ${y + py * sy}`;
  return [
    `M ${p(50, 2)}`,
    `C ${p(7, 23)}, ${p(10, 76)}, ${p(50, 98)}`,
    `C ${p(90, 76)}, ${p(93, 23)}, ${p(50, 2)} Z`,
  ].join(' ');
}

function createFreehandPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const point = points[0];
    return `M ${point.x} ${point.y} l 0.001 0`;
  }

  // Kvadratiska Bézierkurvor till mittpunkter jämnar ut hörn utan att tappa ritpunkter.
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    if (index < points.length - 1) {
      const nextPoint = points[index + 1];
      const middleX = (point.x + nextPoint.x) / 2;
      const middleY = (point.y + nextPoint.y) / 2;
      path += ` Q ${point.x} ${point.y} ${middleX} ${middleY}`;
    } else {
      path += ` L ${point.x} ${point.y}`;
    }
  }
  return path;
}

function createSpiderwebSpokes(x: number, y: number, width: number, height: number) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const radiusX = width / 2;
  const radiusY = height / 2;

  return Array.from({ length: 12 }, (_, index) => {
    const angle = (index * Math.PI) / 6;
    return {
      x1: centerX,
      y1: centerY,
      x2: centerX + Math.cos(angle) * radiusX,
      y2: centerY + Math.sin(angle) * radiusY,
    };
  });
}

// Varje färgband är ett halvt ringsegment, där nästa radie blir mindre åt samma centrum.
function createRainbowBands(x: number, y: number, width: number, height: number) {
  const bandSize = Math.max(0.1, Math.min(width / 16, height / 8));
  const centerX = x + width / 2;
  const baseline = y + height;

  return rainbowDefaultColors.map((color, index) => {
    const outerRx = Math.max(0.1, width / 2 - index * bandSize);
    const outerRy = Math.max(0.1, height - index * bandSize);
    const innerRx = Math.max(0.1, outerRx - bandSize);
    const innerRy = Math.max(0.1, outerRy - bandSize);
    const path = [
      `M ${centerX - outerRx} ${baseline}`,
      `A ${outerRx} ${outerRy} 0 0 1 ${centerX + outerRx} ${baseline}`,
      `L ${centerX + innerRx} ${baseline}`,
      `A ${innerRx} ${innerRy} 0 0 0 ${centerX - innerRx} ${baseline}`,
      'Z',
    ].join(' ');
    return { color, path };
  });
}

function ResizeHandles({
  id,
  left,
  top,
  right,
  bottom,
  showSideHandles,
  showRotation = true,
  rotationLabel,
  onResizePointerDown,
}: {
  id: string;
  left: number;
  top: number;
  right: number;
  bottom: number;
  showSideHandles: boolean;
  showRotation?: boolean;
  rotationLabel: string;
  onResizePointerDown: (e: React.PointerEvent<SVGElement>, id: string, handle: ResizeHandle) => void;
}) {
  const selectionCount = React.useContext(SelectionCountContext);
  const size = 10;
  const handles: Array<{ handle: ResizeHandle; x: number; y: number; cursor: string }> = [
    { handle: 'nw', x: left, y: top, cursor: 'nwse-resize' },
    { handle: 'ne', x: right, y: top, cursor: 'nesw-resize' },
    { handle: 'sw', x: left, y: bottom, cursor: 'nesw-resize' },
    { handle: 'se', x: right, y: bottom, cursor: 'nwse-resize' },
    ...(showSideHandles
      ? [
          { handle: 'n' as const, x: (left + right) / 2, y: top, cursor: 'ns-resize' },
          { handle: 'e' as const, x: right, y: (top + bottom) / 2, cursor: 'ew-resize' },
          { handle: 's' as const, x: (left + right) / 2, y: bottom, cursor: 'ns-resize' },
          { handle: 'w' as const, x: left, y: (top + bottom) / 2, cursor: 'ew-resize' },
        ]
      : []),
  ];

  if (selectionCount !== 1) return null;
  return (
    <>
      {handles.map(({ handle, x, y, cursor }) => (
        <rect
          key={handle}
          x={x - size / 2}
          y={y - size / 2}
          width={size}
          height={size}
          fill="#ffffff"
          stroke="#111827"
          strokeWidth={2}
          style={{ cursor }}
          data-export-ignore="true"
          onPointerDown={(e) => onResizePointerDown(e, id, handle)}
        />
      ))}
      {showRotation && <RotationHandle
        id={id}
        x={(left + right) / 2}
        y={top}
        label={rotationLabel}
        onResizePointerDown={onResizePointerDown}
      />}
    </>
  );
}

function RotationHandle({
  id,
  x,
  y,
  label,
  onResizePointerDown,
}: {
  id: string;
  x: number;
  y: number;
  label: string;
  onResizePointerDown: (e: React.PointerEvent<SVGElement>, id: string, handle: ResizeHandle) => void;
}) {
  const selectionCount = React.useContext(SelectionCountContext);
  const handleY = Math.max(12, y - 28);
  if (selectionCount !== 1) return null;
  return (
    <g data-export-ignore="true">
      <line
        x1={x}
        y1={y}
        x2={x}
        y2={handleY}
        stroke="#7c3aed"
        strokeWidth={2}
        pointerEvents="none"
      />
      <circle
        cx={x}
        cy={handleY}
        r={8}
        fill="#fff"
        stroke="#7c3aed"
        strokeWidth={3}
        style={{ cursor: 'grab', touchAction: 'none' }}
        aria-label={label}
        onPointerDown={(event) => onResizePointerDown(event, id, 'rotate')}
      />
    </g>
  );
}

export function Canvas({
  shapes,
  selectedId,
  selectedIds,
  editingTextId,
  setEditingTextId,
  tool,
  language,
  backgroundColor,
  gridEnabled,
  gridSize,
  symmetry,
  svgRef,
  onTextChange,
  onCanvasPointerDown,
  onShapePointerDown,
  onResizePointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
}: CanvasProps) {
  const t = translations[language];
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = React.useState(100);
  const [viewportSize, setViewportSize] = React.useState({ width: 0, height: 0 });

  React.useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setViewportSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const handleCanvasPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (tool === 'select') setEditingTextId(null);
    onCanvasPointerDown(event);
  };
  const handleShapePointerDown = (event: React.PointerEvent<SVGElement>, id: string) => {
    if (id !== selectedId) {
      const shape = shapes.find((candidate) => candidate.id === id);
      setEditingTextId(shape?.type === 'text' && shape.text.length === 0 ? id : null);
    }
    onShapePointerDown(event, id);
  };
  const zoomFactor = zoom / 100;
  const viewWidth = viewportSize.width / Math.min(zoomFactor, 1);
  const viewHeight = viewportSize.height / Math.min(zoomFactor, 1);
  const viewBox = viewportSize.width > 0 && viewportSize.height > 0
    ? `${(viewportSize.width - viewWidth) / 2} ${(viewportSize.height - viewHeight) / 2} ${viewWidth} ${viewHeight}`
    : undefined;

  return (
    <div ref={viewportRef} className="canvas-viewport">
      <div className="canvas-scroll">
      <svg
        ref={svgRef}
        viewBox={viewBox}
        preserveAspectRatio="none"
        data-drawing-width={viewportSize.width}
        data-drawing-height={viewportSize.height}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        style={{
          width: `${Math.max(zoomFactor, 1) * 100}%`,
          height: `${Math.max(zoomFactor, 1) * 100}%`,
          display: 'block',
          background: backgroundColor,
          cursor: tool === 'select' ? 'default' : 'crosshair',
          touchAction: 'none',
        }}
      >
      <defs>
        {shapes.filter((shape) => shape.type === 'freehand' && shape.brushStyle === 'rainbow').map((shape) => (
          shape.type === 'freehand' && (
            <linearGradient key={shape.id} id={`ritis-rainbow-brush-${shape.id}`} gradientUnits="userSpaceOnUse"
              x1="0" y1="0" x2={shape.width >= shape.height ? 1 : 0} y2={shape.width >= shape.height ? 0 : 1}>
              {['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'].map((color, index) => (
                <stop key={color} offset={`${index * 20}%`} stopColor={color} />
              ))}
            </linearGradient>
          )
        ))}
        {shapes.filter((shape) => shape.erasures?.length).map((shape) => {
          const bounds = shapeBounds(shape);
          const margin = Math.max(bounds.width, bounds.height, 100);
          return (
            <mask key={shape.id} id={`ritis-erase-${shape.id}`} maskUnits="userSpaceOnUse"
              x={bounds.x - margin} y={bounds.y - margin}
              width={bounds.width + 2 * margin} height={bounds.height + 2 * margin}>
              <rect x={bounds.x - margin} y={bounds.y - margin}
                width={bounds.width + 2 * margin} height={bounds.height + 2 * margin} fill="white" />
              {shape.erasures?.map((stroke, index) => {
                const points = stroke.points.map((point) => ({
                  x: bounds.x + point.x * bounds.width,
                  y: bounds.y + point.y * bounds.height,
                }));
                const path = points.map((point, i) => `${i === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
                return <path key={index} d={`${path} L ${points[points.length - 1].x} ${points[points.length - 1].y}`}
                  fill="none" stroke="black" strokeWidth={stroke.width * Math.max(bounds.width, bounds.height)}
                  strokeLinecap="round" strokeLinejoin="round" />;
              })}
            </mask>
          );
        })}
      </defs>
      {gridEnabled && (
        <defs>
          <pattern
            id="ritis-grid"
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1"
              opacity="0.42"
            />
          </pattern>
        </defs>
      )}
      {gridEnabled && (
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#ritis-grid)"
          pointerEvents="none"
          data-export-ignore="true"
        />
      )}
      {symmetry && (
        <line x1={viewportSize.width / 2} x2={viewportSize.width / 2}
          y1={0} y2={viewportSize.height} stroke="#7c3aed" strokeWidth={1}
          strokeDasharray="6,6" pointerEvents="none" data-export-ignore="true" />
      )}
      <SelectionCountContext.Provider value={selectedIds.length}>
      {shapes.map((shape) => {
        const isSelected = selectedIds.includes(shape.id);
        const shapeOpacity = shape.opacity ?? 1;
        const rotationCenter = getShapeRotationCenter(shape);
        const rotationTransform = shape.rotation
          ? `rotate(${shape.rotation} ${rotationCenter.x} ${rotationCenter.y})`
          : undefined;
        const transform = [
          rotationTransform,
          shape.flipX || shape.flipY
            ? `translate(${shape.flipX ? 2 * rotationCenter.x : 0} ${shape.flipY ? 2 * rotationCenter.y : 0}) scale(${shape.flipX ? -1 : 1} ${shape.flipY ? -1 : 1})`
            : undefined,
        ].filter(Boolean).join(' ') || undefined;
        const mask = shape.erasures?.length ? `url(#ritis-erase-${shape.id})` : undefined;
        const colorParts = getShapeColorParts(shape);
        const getPartColor = (key: ShapeColorPartKey) => colorParts.find((part) => part.key === key)?.color;
        const sharedProps = {
          fill: shape.type === 'rainbow' || shape.type === 'line' ? 'none' : shape.color,
          stroke: shape.type === 'line' ? shape.color : isSelected ? '#111827' : 'none',
          fillOpacity: shapeOpacity,
          strokeOpacity: shape.type === 'line' ? shapeOpacity : 1,
          strokeWidth: shape.type === 'line' ? shape.strokeWidth ?? 4 : isSelected ? 2 : 0,
          strokeDasharray: isSelected && shape.type !== 'line' ? '5,5' : undefined,
          style: { cursor: tool === 'select' ? 'move' : 'crosshair' },
          onPointerDown: (e: React.PointerEvent<SVGElement>) => handleShapePointerDown(e, shape.id),
        };

        if (shape.type === 'freehand') {
          const closed = isClosedFreehand(shape);
          const path = `${createFreehandPath(shape.points)}${closed ? ' Z' : ''}`;
          return (
            <g
              key={shape.id}
              transform={transform}
              mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
            >
              <path
                data-brush-stroke="true"
                d={path}
                transform={`matrix(${shape.width} 0 0 ${shape.height} ${shape.x} ${shape.y})`}
                fill={shape.fillColor ?? (closed ? 'transparent' : 'none')}
                fillRule="evenodd"
                stroke={shape.brushStyle === 'rainbow' ? `url(#ritis-rainbow-brush-${shape.id})` : shape.color}
                opacity={shapeOpacity}
                strokeWidth={shape.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={shape.brushStyle === 'dots' ? `${shape.strokeWidth * 0.1} ${shape.strokeWidth * 1.5}` : undefined}
                vectorEffect="non-scaling-stroke"
              />
              {shape.brushStyle === 'glitter' && (
                <path data-brush-stroke="true" d={path}
                  transform={`matrix(${shape.width} 0 0 ${shape.height} ${shape.x} ${shape.y})`}
                  fill="none" stroke="#fff" opacity={shapeOpacity}
                  strokeWidth={Math.max(1, shape.strokeWidth / 3)} strokeLinecap="round"
                  strokeDasharray={`${shape.strokeWidth * 0.1} ${shape.strokeWidth * 1.2}`}
                  vectorEffect="non-scaling-stroke" />
              )}
              {isSelected && (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  fill="none"
                  stroke="#111827"
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                  data-export-ignore="true"
                />
              )}
              {isSelected && selectedIds.length === 1 && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  showRotation={false}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'line') {
          return (
            <g key={shape.id} transform={transform} mask={mask}>
              <line x1={shape.x1} y1={shape.y1} x2={shape.x2} y2={shape.y2} strokeLinecap="round" {...sharedProps} />
              {isSelected && (
                <line
                  x1={shape.x1}
                  y1={shape.y1}
                  x2={shape.x2}
                  y2={shape.y2}
                  stroke="#111827"
                  strokeWidth={8}
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                  data-export-ignore="true"
                />
              )}
              {isSelected && selectedIds.length === 1 && tool === 'select' && (
                <>
                  <circle
                    cx={shape.x1}
                    cy={shape.y1}
                    r={10}
                    fill="#ffffff"
                    stroke="#7c3aed"
                    strokeWidth={3}
                    style={{ cursor: 'grab', touchAction: 'none' }}
                    aria-label={t.lineStartPoint}
                    data-export-ignore="true"
                    onPointerDown={(e) => onResizePointerDown(e, shape.id, 'line-start')}
                  />
                  <circle
                    cx={shape.x2}
                    cy={shape.y2}
                    r={10}
                    fill="#ffffff"
                    stroke="#7c3aed"
                    strokeWidth={3}
                    style={{ cursor: 'grab', touchAction: 'none' }}
                    aria-label={t.lineEndPoint}
                    data-export-ignore="true"
                    onPointerDown={(e) => onResizePointerDown(e, shape.id, 'line-end')}
                  />
                </>
              )}
            </g>
          );
        }

        if (shape.type === 'text') {
          const textWidth = Math.max(shape.fontSize, shape.text.length * shape.fontSize * 0.65);
          const textHeight = shape.fontSize * 1.3;
          const isEditing = isSelected && selectedIds.length === 1 && tool === 'select' && editingTextId === shape.id;
          const showTextSelection = isSelected && tool === 'select';
          return (
            <g key={shape.id} transform={transform} mask={mask} style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}>
              <rect
                x={shape.x}
                y={shape.y}
                width={textWidth}
                height={textHeight}
                fill="transparent"
                stroke={showTextSelection ? '#111827' : 'none'}
                strokeWidth={showTextSelection ? 1 : 0}
                strokeDasharray={showTextSelection ? '5,5' : undefined}
                aria-label={t.doubleClickToEditText}
                onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
                onDoubleClick={(e) => {
                  if (tool !== 'select' || !isSelected) return;
                  e.stopPropagation();
                  setEditingTextId(shape.id);
                }}
              />
              {isEditing && (
                <foreignObject
                  x={shape.x}
                  y={shape.y}
                  width={textWidth}
                  height={textHeight}
                  data-export-ignore="true"
                >
                  <input
                    type="text"
                    value={shape.text}
                    aria-label={t.editTextOnCanvas}
                    autoFocus
                    onChange={(e) => onTextChange(shape.id, e.target.value)}
                    onBlur={() => setEditingTextId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Escape') {
                        e.currentTarget.blur();
                      }
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                      width: '100%',
                      height: '100%',
                      boxSizing: 'border-box',
                      padding: '0 2px',
                      border: 'none',
                      outline: 'none',
                      background: 'white',
                      color: shape.color,
                      caretColor: shape.color,
                      opacity: shapeOpacity,
                      fontSize: `${shape.fontSize}px`,
                      fontFamily: shape.fontFamily ?? 'Arial, sans-serif',
                      lineHeight: `${shape.fontSize}px`,
                    }}
                  />
                </foreignObject>
              )}
              {!isEditing && (
                <text
                  x={shape.x}
                  y={shape.y + shape.fontSize}
                  fill={shape.color}
                  fillOpacity={shapeOpacity}
                  opacity={shapeOpacity}
                  fontSize={shape.fontSize}
                  fontFamily={shape.fontFamily ?? 'Arial, sans-serif'}
                  style={{ pointerEvents: 'none' }}
                >
                  {shape.text}
                </text>
              )}
              {isSelected && tool === 'select' && (
                <RotationHandle
                  id={shape.id}
                  x={shape.x + textWidth / 2}
                  y={shape.y}
                  label={t.rotation}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'rect') {
          return (
            <g key={shape.id} transform={transform} mask={mask}>
              <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} {...sharedProps} />
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'circle') {
          // Äldre sparade cirklar saknar rx och ry och använder därför r som radie.
          const rx = shape.rx ?? shape.r;
          const ry = shape.ry ?? shape.r;
          const left = shape.cx - rx;
          const top = shape.cy - ry;
          const right = shape.cx + rx;
          const bottom = shape.cy + ry;
          return (
            <g key={shape.id} transform={transform} mask={mask}>
              <ellipse cx={shape.cx} cy={shape.cy} rx={rx} ry={ry} {...sharedProps} />
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={left}
                  top={top}
                  right={right}
                  bottom={bottom}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'rabbit') {
          return (
            <g key={shape.id} transform={transform} mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}>
              <RabbitImage shape={shape} />
              {isSelected && (
                <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height}
                  fill="none" stroke="#111827" strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }} data-export-ignore="true" />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'cat' || shape.type === 'dog') {
          return (
            <g key={shape.id} transform={transform} mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}>
              {shape.type === 'cat' ? <CatImage shape={shape} /> : <DogImage shape={shape} />}
              {isSelected && (
                <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height}
                  fill="none" stroke="#111827" strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }} data-export-ignore="true" />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'cloud') {
          return (
            <g key={shape.id} transform={transform} mask={mask}>
              <path d={createCloudPath(shape.x, shape.y, shape.width, shape.height)} {...sharedProps} />
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (
          shape.type === 'sun'
          || shape.type === 'star'
          || shape.type === 'gingerbread'
          || shape.type === 'flower'
          || shape.type === 'leaf'
        ) {
          const centerX = shape.x + shape.width / 2;
          const centerY = shape.y + shape.height / 2;
          const size = Math.min(shape.width, shape.height);
          let drawing: React.ReactNode;

          if (shape.type === 'sun') {
            const radius = size * 0.31;
            const rayStart = size * 0.36;
            const rayEnd = size * 0.47;
            drawing = (
              <g>
                {Array.from({ length: 8 }, (_, index) => {
                  const angle = index * Math.PI / 4;
                  return (
                    <line
                      key={index}
                      x1={centerX + Math.cos(angle) * rayStart}
                      y1={centerY + Math.sin(angle) * rayStart}
                      x2={centerX + Math.cos(angle) * rayEnd}
                      y2={centerY + Math.sin(angle) * rayEnd}
                      stroke={getPartColor('sun-rays')}
                      strokeWidth={Math.max(2, size * 0.07)}
                      strokeLinecap="round"
                    />
                  );
                })}
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={radius}
                  fill={getPartColor('sun-center')}
                />
              </g>
            );
          } else if (shape.type === 'star') {
            drawing = <path d={createStarPath(shape.x, shape.y, shape.width, shape.height)} fill={shape.color} />;
          } else if (shape.type === 'gingerbread') {
            drawing = (
              <g>
                <path
                  d={createGingerbreadPath(shape.x, shape.y, shape.width, shape.height)}
                  fill={getPartColor('gingerbread-body')}
                  stroke={getPartColor('gingerbread-outline')}
                  strokeWidth={Math.max(1.5, size * 0.02)}
                  strokeLinejoin="round"
                />
                <circle cx={shape.x + shape.width * 0.42} cy={shape.y + shape.height * 0.23} r={Math.max(1.5, size * 0.025)} fill={getPartColor('gingerbread-eyes')} />
                <circle cx={shape.x + shape.width * 0.58} cy={shape.y + shape.height * 0.23} r={Math.max(1.5, size * 0.025)} fill={getPartColor('gingerbread-eyes')} />
                <circle cx={centerX} cy={shape.y + shape.height * 0.5} r={Math.max(2, size * 0.04)} fill={getPartColor('gingerbread-button-red')} />
                <circle cx={centerX} cy={shape.y + shape.height * 0.62} r={Math.max(2, size * 0.04)} fill={getPartColor('gingerbread-button-green')} />
              </g>
            );
          } else if (shape.type === 'flower') {
            drawing = (
              <g>
                {Array.from({ length: 8 }, (_, index) => {
                  const angle = index * Math.PI / 4;
                  return (
                    <ellipse
                      key={index}
                      cx={centerX + Math.cos(angle) * shape.width * 0.25}
                      cy={centerY + Math.sin(angle) * shape.height * 0.25}
                      rx={shape.width * 0.2}
                      ry={shape.height * 0.2}
                      fill={getPartColor('flower-petals')}
                    />
                  );
                })}
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={size * 0.16}
                  fill={getPartColor('flower-center')}
                />
              </g>
            );
          } else {
            drawing = (
              <g>
                <path
                  d={createLeafPath(shape.x, shape.y, shape.width, shape.height)}
                  fill={getPartColor('leaf-body')}
                  stroke={getPartColor('leaf-outline')}
                  strokeWidth={Math.max(1.5, size * 0.02)}
                />
                <path
                  d={[
                    `M ${centerX} ${shape.y + shape.height * 0.9}`,
                    `Q ${centerX} ${centerY}, ${centerX} ${shape.y + shape.height * 0.1}`,
                    `M ${centerX} ${centerY + shape.height * 0.16} L ${shape.x + shape.width * 0.27} ${centerY - shape.height * 0.06}`,
                    `M ${centerX} ${centerY + shape.height * 0.03} L ${shape.x + shape.width * 0.74} ${centerY - shape.height * 0.19}`,
                    `M ${centerX} ${centerY - shape.height * 0.12} L ${shape.x + shape.width * 0.34} ${centerY - shape.height * 0.33}`,
                  ].join(' ')}
                  fill="none"
                  stroke={getPartColor('leaf-veins')}
                  strokeWidth={Math.max(1, size * 0.015)}
                  pointerEvents="none"
                />
              </g>
            );
          }

          return (
            <g
              key={shape.id}
              transform={transform}
              mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
            >
              <g opacity={shapeOpacity}>{drawing}</g>
              {isSelected && (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  fill="none"
                  stroke="#111827"
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                  data-export-ignore="true"
                />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'spiderweb') {
          const centerX = shape.x + shape.width / 2;
          const centerY = shape.y + shape.height / 2;
          return (
            <g
              key={shape.id}
              transform={transform}
              mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
            >
              <rect
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                fill="transparent"
              />
              <g opacity={shapeOpacity} pointerEvents="none">
                {Array.from({ length: 6 }, (_, index) => {
                  const scale = (index + 1) / 6;
                  return (
                    <ellipse
                      key={`ring-${index}`}
                      cx={centerX}
                      cy={centerY}
                      rx={shape.width * scale / 2}
                      ry={shape.height * scale / 2}
                      fill="none"
                      stroke={shape.color}
                      strokeWidth={shape.strokeWidth}
                    />
                  );
                })}
                {createSpiderwebSpokes(shape.x, shape.y, shape.width, shape.height).map((spoke, index) => (
                  <line
                    key={`spoke-${index}`}
                    {...spoke}
                    stroke={shape.color}
                    strokeWidth={shape.strokeWidth}
                  />
                ))}
              </g>
              {isSelected && (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  fill="none"
                  stroke="#111827"
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                  data-export-ignore="true"
                />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'unicorn') {
          return (
            <g
              key={shape.id}
              transform={transform}
              mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
            >
              <UnicornImage shape={shape} />
              {isSelected && (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  fill="none"
                  stroke="#111827"
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                  data-export-ignore="true"
                />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        if (shape.type === 'rainbow') {
          return (
            <g
              key={shape.id}
              transform={transform}
              mask={mask}
              style={{ cursor: tool === 'select' ? 'move' : 'crosshair' }}
              onPointerDown={(e) => handleShapePointerDown(e, shape.id)}
            >
              <g opacity={shapeOpacity}>
                {createRainbowBands(shape.x, shape.y, shape.width, shape.height).map(({ color, path }, index) => (
                  <path
                    key={rainbowColorPartKeys[index]}
                    d={path}
                    fill={getPartColor(rainbowColorPartKeys[index]) ?? color}
                  />
                ))}
              </g>
              {isSelected && (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  fill="none"
                  stroke="#111827"
                  strokeDasharray="5,5"
                  style={{ pointerEvents: 'none' }}
                />
              )}
              {isSelected && tool === 'select' && (
                <ResizeHandles
                  id={shape.id}
                  rotationLabel={t.rotation}
                  left={shape.x}
                  top={shape.y}
                  right={shape.x + shape.width}
                  bottom={shape.y + shape.height}
                  showSideHandles={true}
                  onResizePointerDown={onResizePointerDown}
                />
              )}
            </g>
          );
        }

        return (
          <g key={shape.id} transform={transform} mask={mask}>
            <path d={createHeartPath(shape.x, shape.y, shape.width, shape.height)} {...sharedProps} />
            {isSelected && tool === 'select' && (
              <ResizeHandles
                id={shape.id}
                rotationLabel={t.rotation}
                left={shape.x}
                top={shape.y}
                right={shape.x + shape.width}
                bottom={shape.y + shape.height}
                showSideHandles={true}
                onResizePointerDown={onResizePointerDown}
              />
            )}
          </g>
        );
      })}
      </SelectionCountContext.Provider>
      </svg>
      </div>
      <div className="canvas-zoom-control">
        <label htmlFor="canvas-zoom-slider">{t.zoom}</label>
        <input
          id="canvas-zoom-slider"
          type="range"
          min={25}
          max={400}
          step={1}
          value={zoom}
          aria-label={t.zoom}
          onChange={(event) => setZoom(Number(event.target.value))}
        />
        <button
          type="button"
          className="canvas-zoom-reset"
          aria-label={t.resetZoom}
          title={t.resetZoom}
          onClick={() => setZoom(100)}
        >
          <span aria-hidden="true">🏠</span> {t.zoomHome}
        </button>
      </div>
    </div>
  );
}
