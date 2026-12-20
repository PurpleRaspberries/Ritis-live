// Samlar ritprogrammets tillstånd och kopplar ihop verktygsfält, canvas och egenskapspanel.
// Hanterar filåtgärder och synkroniserar ritningens namn med webbläsarfliken.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BrushStyle, DrawingFileFormat, Layer, Shape, ShapeColorPartKey, StampStyle, TextFontFamily, Tool } from './types';
import { isLanguage, translations, type Language } from './i18n';
import { Toolbar } from './components/Toolbar';
import { RestartConfirmationDialog } from './components/RestartConfirmationDialog';
import { SaveFormatDialog } from './components/SaveFormatDialog';
import { Canvas } from './components/Canvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { usePointerEvents } from './hooks/usePointerEvents';
import { catDefaultColors, dogDefaultColors, rabbitDefaultColors, unicornDefaultColors } from './utils/shapeColors';
import { cloneShapes, parseClipboardShapes, serializeClipboardShapes } from './utils/clipboard';
import { eraseShape } from './utils/creativeTools';
import { createColoringPicture, type ColoringPicture } from './utils/coloringPictures';
import { createTracingPicture, type TracingPicture } from './utils/tracingPictures';
import {
  saveDrawingAsFormat,
  saveDrawingWithFilePicker,
  loadDrawingFromFile,
} from './utils/storage';

function hexToRgba(hex: string, opacity: number): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return hex;
  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

interface DrawingSnapshot {
  shapes: Shape[];
  backgroundColor: string;
  backgroundTransparent: boolean;
  backgroundOpacity: number;
}

export default function App() {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [tool, setTool] = useState<Tool>('freehand');
  const [color, setColor] = useState('#3b82f6');
  const [unicornColor, setUnicornColor] = useState(unicornDefaultColors.body);
  const [rabbitColor, setRabbitColor] = useState(rabbitDefaultColors.body);
  const [catColor, setCatColor] = useState(catDefaultColors.body);
  const [dogColor, setDogColor] = useState(dogDefaultColors.body);
  const [penWidth, setPenWidth] = useState(10);
  const [brushStyle, setBrushStyle] = useState<BrushStyle>('plain');
  const [stampStyle, setStampStyle] = useState<StampStyle>('heart');
  const [symmetry, setSymmetry] = useState(false);
  const [shapeOpacity, setShapeOpacity] = useState(1);
  const [gridEnabled, setGridEnabled] = useState(() => window.localStorage.getItem('ritis-grid-enabled') === 'true');
  const [gridSize, setGridSize] = useState(() => {
    const savedSize = Number(window.localStorage.getItem('ritis-grid-size'));
    return Number.isFinite(savedSize) && savedSize >= 1 && savedSize <= 40 ? savedSize : 20;
  });
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [backgroundTransparent, setBackgroundTransparent] = useState(false);
  const [backgroundOpacity, setBackgroundOpacity] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [multiSelect, setMultiSelect] = useState(false);
  const selectedId = selectedIds[0] ?? null;
  const setSelectedId = (id: string | null) => setSelectedIds(id ? [id] : []);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [restartDialogOpen, setRestartDialogOpen] = useState(false);
  const [saveFormatDialogOpen, setSaveFormatDialogOpen] = useState(false);
  const [fileName, setFileName] = useState('');
  const [activeLayer, setActiveLayer] = useState<Layer>(1);
  const [language, setLanguage] = useState<Language>(() => {
    const savedLanguage = window.localStorage.getItem('ritis-language');
    return isLanguage(savedLanguage) ? savedLanguage : 'sv';
  });
  const historyRef = useRef<{
    past: DrawingSnapshot[];
    future: DrawingSnapshot[];
    previous: DrawingSnapshot;
    pending: DrawingSnapshot | null;
    timer: number | null;
    skipNext: boolean;
  }>({
    past: [],
    future: [],
    previous: { shapes, backgroundColor, backgroundTransparent, backgroundOpacity },
    pending: null,
    timer: null,
    skipNext: false,
  });
  const canvasRef = useRef<SVGSVGElement>(null);
  const pasteRef = useRef({ text: '', count: 0 });
  const t = translations[language];
  const isCatTool = tool === 'cat' || (tool === 'stamp' && stampStyle === 'cat');
  const isDogTool = tool === 'dog' || (tool === 'stamp' && stampStyle === 'dog');
  const toolColor = tool === 'unicorn' ? unicornColor : tool === 'rabbit' ? rabbitColor : isCatTool ? catColor : isDogTool ? dogColor : color;

  useEffect(() => {
    const history = historyRef.current;
    const current = { shapes, backgroundColor, backgroundTransparent, backgroundOpacity };
    if (history.skipNext) {
      history.skipNext = false;
      history.previous = current;
      return;
    }
    if (JSON.stringify(history.previous) === JSON.stringify(current)) {
      history.previous = current;
      return;
    }

    if (history.pending === null) history.pending = history.previous;
    history.future = [];
    setCanUndo(true);
    setCanRedo(false);
    history.previous = current;
    if (history.timer !== null) window.clearTimeout(history.timer);
    history.timer = window.setTimeout(() => {
      if (history.pending !== null) history.past.push(history.pending);
      history.pending = null;
      history.timer = null;
      setCanUndo(history.past.length > 0);
    }, 500);
  }, [shapes, backgroundColor, backgroundTransparent, backgroundOpacity]);

  useEffect(() => () => {
    const history = historyRef.current;
    if (history.timer !== null) window.clearTimeout(history.timer);
  }, []);

  // Sparar språkvalet och visar alltid appnamnet samt ritningens namn utan filändelse.
  useEffect(() => {
    window.localStorage.setItem('ritis-language', language);
    document.documentElement.lang = language;
    const drawingName = (fileName || t.newFileName).replace(/\.[^.]+$/, '');
    document.title = `${t.appTitle} - ${drawingName}`;
  }, [language, fileName, t.appTitle, t.newFileName]);

  useEffect(() => {
    window.localStorage.setItem('ritis-grid-enabled', String(gridEnabled));
  }, [gridEnabled]);

  useEffect(() => {
    window.localStorage.setItem('ritis-grid-size', String(gridSize));
  }, [gridSize]);

  const handleToolChange = (newTool: Tool) => {
    setTool(newTool);
    if (newTool !== 'select') setMultiSelect(false);
    if (newTool !== 'select') {
      setSelectedId(null);
      setEditingTextId(null);
    }
  };

  const flushPendingHistory = useCallback(() => {
    const history = historyRef.current;
    if (history.timer !== null) window.clearTimeout(history.timer);
    history.timer = null;
    if (history.pending !== null) {
      history.past.push(history.pending);
      history.pending = null;
      history.future = [];
      setCanUndo(history.past.length > 0);
      setCanRedo(false);
    }
  }, []);

  const {
    draftShape,
    mirroredDraft,
    eraserPoints,
    handleCanvasPointerDown,
    handleShapePointerDown,
    handleResizePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleCanvasPointerLeave,
  } = usePointerEvents({
    tool,
    setTool,
    color: toolColor,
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
    onActionStart: flushPendingHistory,
    onFillBackground: () => {
      setBackgroundColor(color);
      setBackgroundTransparent(false);
    },
  });

  const handleColorChange = (newColor: string) => {
    if (tool === 'unicorn' && !selectedId) setUnicornColor(newColor);
    else if (tool === 'rabbit' && !selectedId) setRabbitColor(newColor);
    else if (isCatTool && !selectedId) setCatColor(newColor);
    else if (isDogTool && !selectedId) setDogColor(newColor);
    else setColor(newColor);
    if (selectedId) {
      setShapes((prev) => prev.map((shape) => (
        shape.id === selectedId && shape.type !== 'rainbow'
          ? shape.type === 'unicorn'
            ? { ...shape, color: newColor, partColors: { ...shape.partColors, 'unicorn-body': newColor } }
            : shape.type === 'rabbit'
              ? { ...shape, color: newColor, partColors: { ...shape.partColors, 'rabbit-body': newColor } }
            : shape.type === 'cat'
              ? { ...shape, color: newColor, partColors: { ...shape.partColors, 'cat-body': newColor } }
            : shape.type === 'dog'
              ? { ...shape, color: newColor, partColors: { ...shape.partColors, 'dog-body': newColor } }
              : { ...shape, color: newColor }
          : shape
      )));
    }
  };

  const handlePartColorChange = (key: ShapeColorPartKey, newColor: string) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === selectedId
        ? (shape.type === 'unicorn' && key === 'unicorn-body') || (shape.type === 'rabbit' && key === 'rabbit-body')
          || (shape.type === 'cat' && key === 'cat-body') || (shape.type === 'dog' && key === 'dog-body')
          ? { ...shape, color: newColor, partColors: { ...shape.partColors, [key]: newColor } }
          : { ...shape, partColors: { ...shape.partColors, [key]: newColor } }
        : shape
    )));
  };

  const handlePenWidthChange = (width: number) => {
    setPenWidth(width);
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === selectedId && (shape.type === 'freehand' || shape.type === 'line' || shape.type === 'spiderweb')
        ? { ...shape, strokeWidth: width }
        : shape
    )));
  };

  const handleShapeOpacityChange = (opacity: number) => {
    setShapeOpacity(opacity);
    if (selectedId) {
      setShapes((prev) => prev.map((shape) => (
        shape.id === selectedId ? { ...shape, opacity } : shape
      )));
    }
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setShapes((prev) => prev.filter((s) => !selectedIds.includes(s.id)));
    setSelectedId(null);
    setEditingTextId(null);
  };

  const handleDuplicateSelected = useCallback(() => {
    const selectedShapes = shapes.filter((shape) => selectedIds.includes(shape.id));
    if (!selectedShapes.length) return;
    const duplicates = cloneShapes(selectedShapes, 20);
    setShapes((prev) => [...prev, ...duplicates]);
    setSelectedIds(duplicates.map((shape) => shape.id));
  }, [selectedIds, shapes]);

  const groupSelected = () => {
    if (selectedIds.length < 2) return;
    const groupId = crypto.randomUUID();
    setShapes((prev) => prev.map((shape) => selectedIds.includes(shape.id) ? { ...shape, groupId } : shape));
    setMultiSelect(false);
  };

  const ungroupSelected = () => {
    setShapes((prev) => prev.map((shape) => selectedIds.includes(shape.id) ? { ...shape, groupId: undefined } : shape));
  };

  const handleUndo = useCallback(() => {
    flushPendingHistory();
    const history = historyRef.current;
    const previous = history.past.pop();
    if (!previous) return;
    history.future.push({ shapes, backgroundColor, backgroundTransparent, backgroundOpacity });
    setCanUndo(history.past.length > 0);
    setCanRedo(true);
    history.skipNext = true;
    setShapes(previous.shapes);
    setBackgroundColor(previous.backgroundColor);
    setBackgroundTransparent(previous.backgroundTransparent);
    setBackgroundOpacity(previous.backgroundOpacity);
    setSelectedIds((ids) => ids.filter((id) => previous.shapes.some((shape) => shape.id === id)));
  }, [flushPendingHistory, shapes, backgroundColor, backgroundTransparent, backgroundOpacity]);

  const handleRedo = useCallback(() => {
    flushPendingHistory();
    const history = historyRef.current;
    const next = history.future.pop();
    if (!next) return;
    history.past.push({ shapes, backgroundColor, backgroundTransparent, backgroundOpacity });
    setCanUndo(true);
    setCanRedo(history.future.length > 0);
    history.skipNext = true;
    setShapes(next.shapes);
    setBackgroundColor(next.backgroundColor);
    setBackgroundTransparent(next.backgroundTransparent);
    setBackgroundOpacity(next.backgroundOpacity);
    setSelectedIds((ids) => ids.filter((id) => next.shapes.some((shape) => shape.id === id)));
  }, [flushPendingHistory, shapes, backgroundColor, backgroundTransparent, backgroundOpacity]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement
        && (target.isContentEditable || target.matches('input, textarea, select'))
      ) return;
      if (document.querySelector('dialog[open]')) return;

      const modifier = event.ctrlKey || event.metaKey;
      if (!modifier && !event.altKey && !event.shiftKey
        && (event.key === 'Delete' || event.key === 'Backspace')
        && selectedId && window.getSelection()?.isCollapsed !== false) {
        event.preventDefault();
        flushPendingHistory();
        setShapes((prev) => prev.filter((shape) => !selectedIds.includes(shape.id)));
        setSelectedIds([]);
        setEditingTextId(null);
        return;
      }
      if (!modifier) return;
      const key = event.key.toLowerCase();
      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) handleRedo();
        else handleUndo();
      } else if (key === 'y') {
        event.preventDefault();
        handleRedo();
      } else if (key === 'd' && selectedId) {
        event.preventDefault();
        handleDuplicateSelected();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flushPendingHistory, handleDuplicateSelected, handleRedo, handleUndo, selectedId, selectedIds]);

  useEffect(() => {
    const ignoreClipboardEvent = (event: ClipboardEvent) => {
      const target = event.target;
      return Boolean(document.querySelector('dialog[open]'))
        || (target instanceof HTMLElement
          && (target.isContentEditable || target.matches('input, textarea, select')));
    };
    const handleCopy = (event: ClipboardEvent) => {
      if (ignoreClipboardEvent(event) || window.getSelection()?.isCollapsed === false) return;
      const selectedShapes = shapes.filter((shape) => selectedIds.includes(shape.id));
      if (!selectedShapes.length) return;
      if (!event.clipboardData) {
        window.alert(t.clipboardCopyFailed);
        return;
      }
      const text = serializeClipboardShapes(selectedShapes);
      try {
        event.clipboardData.setData('text/plain', text);
      } catch (error) {
        console.error(t.clipboardCopyFailed, error);
        window.alert(t.clipboardCopyFailed);
        return;
      }
      event.preventDefault();
      pasteRef.current = { text, count: 0 };
    };
    const handlePaste = (event: ClipboardEvent) => {
      if (ignoreClipboardEvent(event) || !event.clipboardData) return;
      const text = event.clipboardData.getData('text/plain');
      const result = parseClipboardShapes(text);
      if (result.status === 'unrelated') return;
      event.preventDefault();
      if (result.status === 'invalid') {
        window.alert(t.clipboardInvalid);
        return;
      }
      const count = pasteRef.current.text === text ? pasteRef.current.count + 1 : 1;
      pasteRef.current = { text, count };
      const pasted = cloneShapes(result.shapes, count * 20);
      flushPendingHistory();
      setShapes((prev) => [...prev, ...pasted]);
      setSelectedIds(pasted.map((shape) => shape.id));
      setEditingTextId(null);
      setTool('select');
      setMultiSelect(false);
      setActiveLayer(pasted[0].layer);
    };
    window.addEventListener('copy', handleCopy);
    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('copy', handleCopy);
      window.removeEventListener('paste', handlePaste);
    };
  }, [flushPendingHistory, selectedIds, shapes, t.clipboardCopyFailed, t.clipboardInvalid]);

  const handleConfirmRestart = () => {
    setShapes([]);
    setSelectedId(null);
    setEditingTextId(null);
    setRestartDialogOpen(false);
  };

  // En öppnad ritning uppdaterar former, bakgrund och filnamn tillsammans.
  const handleOpenFile = (file: File) => {
    loadDrawingFromFile(file, (loadedShapes, background) => {
      setShapes(loadedShapes);
      setSelectedId(null);
      setEditingTextId(null);
      setBackgroundTransparent(background === null || background.opacity === 0);
      if (background !== null) {
        setBackgroundColor(background.color);
        setBackgroundOpacity(background.opacity);
      }
      setFileName(file.name);
    }, language);
  };

  const handleBackgroundColorChange = (newColor: string) => {
    setBackgroundColor(newColor);
    setBackgroundTransparent(false);
  };

  const handleLayerChange = (layer: Layer) => {
    setActiveLayer(layer);
    if (selectedId) {
      setShapes((prev) => prev.map((shape) => (
        selectedIds.includes(shape.id) ? { ...shape, layer } : shape
      )));
    }
  };

  const handlePositionChange = (axis: 'x' | 'y', value: number) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => {
      if (shape.id !== selectedId) return shape;
      if (shape.type === 'circle') {
        return axis === 'x' ? { ...shape, cx: value } : { ...shape, cy: value };
      }
      if (shape.type === 'line') {
        return axis === 'x'
          ? { ...shape, x2: value + shape.x2 - shape.x1, x1: value }
          : { ...shape, y2: value + shape.y2 - shape.y1, y1: value };
      }
      return axis === 'x' ? { ...shape, x: value } : { ...shape, y: value };
    }));
  };

  const handleSizeChange = (dimension: 'width' | 'height', value: number) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => {
      if (shape.id !== selectedId || shape.type === 'text') return shape;
      const safeValue = Math.max(shape.type === 'line' ? 0 : 10, value);
      if (shape.type === 'line') {
        return dimension === 'width'
          ? { ...shape, x2: shape.x1 + Math.sign(shape.x2 - shape.x1 || 1) * safeValue }
          : { ...shape, y2: shape.y1 + Math.sign(shape.y2 - shape.y1 || 1) * safeValue };
      }
      if (shape.type === 'circle') {
        const rx = dimension === 'width' ? safeValue / 2 : shape.rx ?? shape.r;
        const ry = dimension === 'height' ? safeValue / 2 : shape.ry ?? shape.r;
        return { ...shape, rx, ry, r: Math.max(rx, ry) };
      }
      return dimension === 'width'
        ? { ...shape, width: safeValue }
        : { ...shape, height: safeValue };
    }));
  };

  const handleRotationChange = (rotation: number) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === selectedId ? { ...shape, rotation } : shape
    )));
  };

  const handleTextChange = (id: string, text: string) => {
    if (selectedId !== id) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === id && shape.type === 'text' ? { ...shape, text } : shape
    )));
  };

  const handleTextSizeChange = (fontSize: number) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === selectedId && shape.type === 'text'
        ? { ...shape, fontSize: Math.max(8, fontSize) }
        : shape
    )));
  };

  const handleTextFontChange = (fontFamily: TextFontFamily) => {
    if (!selectedId) return;
    setShapes((prev) => prev.map((shape) => (
      shape.id === selectedId && shape.type === 'text'
        ? { ...shape, fontFamily }
        : shape
    )));
  };

  // Samlar sparning och export; webbläsarens filväljare avgör format när den finns.
  const handleSaveExport = async () => {
    if (!canvasRef.current) {
      window.alert(t.missingCanvasForExport);
      return;
    }

    try {
      const result = await saveDrawingWithFilePicker(
        shapes,
        canvasRef.current,
        fileName || t.newFileName,
        language,
        backgroundTransparent ? null : hexToRgba(backgroundColor, backgroundOpacity),
      );
      if (result.status === 'unsupported') setSaveFormatDialogOpen(true);
      else if (result.status === 'saved') setFileName(result.fileName);
    } catch (error) {
      console.error(t.saveFailed, error);
      window.alert(t.saveFailed);
    }
  };

  const handleSaveFormat = async (format: DrawingFileFormat, chosenFileName: string) => {
    setSaveFormatDialogOpen(false);
    if (!canvasRef.current) {
      window.alert(t.missingCanvasForExport);
      return;
    }

    const baseName = chosenFileName.trim().replace(/\.(json|jpe?g|png|svg)$/i, '') || t.newFileName;
    const extension = format === 'jpeg' ? 'jpg' : format;
    try {
      const saved = await saveDrawingAsFormat(
        format,
        shapes,
        canvasRef.current,
        baseName,
        language,
        backgroundTransparent ? null : hexToRgba(backgroundColor, backgroundOpacity),
      );
      if (saved) setFileName(`${baseName}.${extension}`);
    } catch (error) {
      const errorMessage = format === 'json' ? t.saveFailed : t.exportFailed;
      console.error(errorMessage, error);
      window.alert(errorMessage);
    }
  };

  // Förhandsgranskningen inkluderar den pågående formen; lager sorteras före ritning.
  const previewShapes = eraserPoints ? shapes.map((shape) => eraseShape(shape, eraserPoints, penWidth)) : shapes;
  const allShapes = [...previewShapes, ...(draftShape ? [draftShape] : []), ...(mirroredDraft ? [mirroredDraft] : [])]
    .sort((a, b) => a.layer - b.layer);
  const handleColoringPicture = (picture: ColoringPicture) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = Number(canvas.dataset.drawingWidth) || canvas.clientWidth;
    const height = Number(canvas.dataset.drawingHeight) || canvas.clientHeight;
    if (width <= 0 || height <= 0) {
      window.alert(t.invalidCanvasSize);
      return;
    }
    flushPendingHistory();
    setShapes((prev) => [...prev, ...createColoringPicture(picture, width, height, activeLayer)]);
    setSelectedId(null);
    setEditingTextId(null);
    setTool('fill');
  };

  const handleTracingPicture = (picture: TracingPicture) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      window.alert(t.missingCanvasForExport);
      return;
    }
    const width = Number(canvas.dataset.drawingWidth) || canvas.clientWidth;
    const height = Number(canvas.dataset.drawingHeight) || canvas.clientHeight;
    if (width <= 0 || height <= 0) {
      window.alert(t.invalidCanvasSize);
      return;
    }
    flushPendingHistory();
    setShapes((prev) => [...prev, ...createTracingPicture(picture, width, height, activeLayer)]);
    setSelectedId(null);
    setEditingTextId(null);
    setMultiSelect(false);
    setTool('freehand');
  };

  const clearTracingGuides = () => {
    flushPendingHistory();
    const guideIds = new Set(shapes.filter((shape) => shape.traceGuide).map((shape) => shape.id));
    setShapes((prev) => prev.filter((shape) => !shape.traceGuide));
    setSelectedIds((ids) => ids.filter((id) => !guideIds.has(id)));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', margin: 0 }}>
      <Toolbar
        tool={tool}
        setTool={handleToolChange}
        hasSelection={Boolean(selectedId)}
        canGroup={selectedIds.length > 1}
        canUngroup={shapes.some((shape) => selectedIds.includes(shape.id) && Boolean(shape.groupId))}
        onGroup={groupSelected}
        onUngroup={ungroupSelected}
        multiSelect={multiSelect}
        onMultiSelectChange={setMultiSelect}
        canUndo={canUndo}
        canRedo={canRedo}
        onDuplicateSelected={handleDuplicateSelected}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onRestartRequest={() => setRestartDialogOpen(true)}
        onSaveExport={handleSaveExport}
        onOpenFile={handleOpenFile}
        activeLayer={activeLayer}
        onLayerChange={handleLayerChange}
        language={language}
        onLanguageChange={setLanguage}
        backgroundColor={backgroundColor}
        backgroundTransparent={backgroundTransparent}
        backgroundOpacity={backgroundOpacity}
        onBackgroundColorChange={handleBackgroundColorChange}
        onBackgroundTransparentChange={setBackgroundTransparent}
        onBackgroundOpacityChange={setBackgroundOpacity}
        gridEnabled={gridEnabled}
        gridSize={gridSize}
        onGridEnabledChange={setGridEnabled}
        onGridSizeChange={setGridSize}
        symmetry={symmetry}
        onSymmetryChange={setSymmetry}
        onColoringPicture={handleColoringPicture}
        onTracingPicture={handleTracingPicture}
        hasTracingGuides={shapes.some((shape) => shape.traceGuide)}
        onClearTracingGuides={clearTracingGuides}
      />
      <div
        className={backgroundTransparent ? 'canvas-transparent-background' : undefined}
        style={{ display: 'flex', flex: 1, minHeight: 0 }}
      >
        <Canvas
          shapes={allShapes}
          selectedId={selectedId}
          selectedIds={selectedIds}
          editingTextId={editingTextId}
          setEditingTextId={setEditingTextId}
          tool={tool}
          language={language}
          backgroundColor={backgroundTransparent ? 'transparent' : hexToRgba(backgroundColor, backgroundOpacity)}
          svgRef={canvasRef}
          gridEnabled={gridEnabled}
          gridSize={gridSize}
          symmetry={symmetry}
          onTextChange={handleTextChange}
          onCanvasPointerDown={handleCanvasPointerDown}
          onShapePointerDown={handleShapePointerDown}
          onResizePointerDown={handleResizePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handleCanvasPointerLeave}
        />
        <PropertiesPanel
          language={language}
          tool={tool}
          penWidth={penWidth}
          penColor={toolColor}
          onPenWidthChange={handlePenWidthChange}
          shapeOpacity={shapeOpacity}
          onShapeOpacityChange={handleShapeOpacityChange}
          selectedShape={selectedIds.length === 1 ? shapes.find((shape) => shape.id === selectedId) ?? null : null}
          hasSelection={selectedIds.length > 0}
          selectionCount={selectedIds.length}
          onPositionChange={handlePositionChange}
          onSizeChange={handleSizeChange}
          onRotationChange={handleRotationChange}
          onTextChange={(text) => {
            if (selectedId) handleTextChange(selectedId, text);
          }}
          onTextSizeChange={handleTextSizeChange}
          onTextFontChange={handleTextFontChange}
          onLayerChange={handleLayerChange}
          onColorChange={handleColorChange}
          onPartColorChange={handlePartColorChange}
          onDeleteSelected={deleteSelected}
          brushStyle={brushStyle}
          onBrushStyleChange={setBrushStyle}
          stampStyle={stampStyle}
          onStampStyleChange={setStampStyle}
        />
      </div>
      {restartDialogOpen && (
        <RestartConfirmationDialog
          language={language}
          onConfirm={handleConfirmRestart}
          onCancel={() => setRestartDialogOpen(false)}
        />
      )}
      {saveFormatDialogOpen && (
        <SaveFormatDialog
          language={language}
          fileName={fileName || t.newFileName}
          onSelect={handleSaveFormat}
          onCancel={() => setSaveFormatDialogOpen(false)}
        />
      )}
    </div>
  );
}
