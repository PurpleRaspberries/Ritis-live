// Visar och redigerar egenskaper för det objekt som är markerat på canvasen.
// Tar emot objekt och ändringsfunktioner från App och använder färgväljaren.
import { useState } from 'react';
import { textFontFamilies, type BrushStyle, type Layer, type Shape, type ShapeColorPartKey, type StampStyle, type TextFontFamily, type Tool } from '../types';
import { translations, type Language } from '../i18n';
import { ColorPicker } from './ColorPicker';
import { getShapeColorParts } from '../utils/shapeColors';
import { creativeTranslations } from '../creativeTranslations';
import { isBrushStyle } from '../utils/creativeTools';

interface PropertiesPanelProps {
  language: Language;
  tool: Tool;
  penWidth: number;
  penColor: string;
  onPenWidthChange: (width: number) => void;
  shapeOpacity: number;
  onShapeOpacityChange: (opacity: number) => void;
  selectedShape: Shape | null;
  hasSelection: boolean;
  selectionCount: number;
  onPositionChange: (axis: 'x' | 'y', value: number) => void;
  onSizeChange: (dimension: 'width' | 'height', value: number) => void;
  onRotationChange: (rotation: number) => void;
  onTextChange: (text: string) => void;
  onTextSizeChange: (fontSize: number) => void;
  onTextFontChange: (fontFamily: TextFontFamily) => void;
  onLayerChange: (layer: Layer) => void;
  onColorChange: (color: string) => void;
  onPartColorChange: (key: ShapeColorPartKey, color: string) => void;
  onDeleteSelected: () => void;
  brushStyle: BrushStyle;
  onBrushStyleChange: (style: BrushStyle) => void;
  stampStyle: StampStyle;
  onStampStyleChange: (style: StampStyle) => void;
}

export function PropertiesPanel({
  language,
  tool,
  penWidth,
  penColor,
  onPenWidthChange,
  shapeOpacity,
  onShapeOpacityChange,
  selectedShape,
  hasSelection,
  selectionCount,
  onPositionChange,
  onSizeChange,
  onRotationChange,
  onTextChange,
  onTextSizeChange,
  onTextFontChange,
  onLayerChange,
  onColorChange,
  onPartColorChange,
  onDeleteSelected,
  brushStyle,
  onBrushStyleChange,
  stampStyle,
  onStampStyleChange,
}: PropertiesPanelProps) {
  const t = translations[language];
  const c = creativeTranslations[language];
  const [showAdvanced, setShowAdvanced] = useState(false);
  // Ett markerat streck visar sina egna värden; annars visas inställningarna för nästa streck.
  const selectedStrokeWidth = selectedShape?.type === 'line'
    ? selectedShape.strokeWidth ?? 4
    : selectedShape?.type === 'freehand'
      ? selectedShape.strokeWidth
      : selectedShape?.type === 'spiderweb'
        ? selectedShape.strokeWidth
        : null;
  const showsPenWidth = tool === 'freehand' || tool === 'line' || tool === 'spiderweb' || tool === 'eraser' || tool === 'stamp' || selectedStrokeWidth !== null;
  const displayedPenWidth = selectedStrokeWidth ?? penWidth;
  const displayedPenColor = selectedShape && selectedShape.type !== 'rainbow'
    ? selectedShape.type === 'unicorn' ? selectedShape.partColors?.['unicorn-body'] ?? selectedShape.color
      : selectedShape.type === 'rabbit' ? selectedShape.partColors?.['rabbit-body'] ?? selectedShape.color : selectedShape.color
    : penColor;
  const displayedShapeOpacity = selectedShape?.opacity ?? shapeOpacity;
  const shapeColorParts = selectedShape ? getShapeColorParts(selectedShape) : [];
  const position = selectedShape?.type === 'circle'
    ? { x: selectedShape.cx, y: selectedShape.cy }
    : selectedShape?.type === 'line'
      ? { x: selectedShape.x1, y: selectedShape.y1 }
      : selectedShape ? { x: selectedShape.x, y: selectedShape.y } : null;
  const size = !selectedShape || selectedShape.type === 'text' ? null
    : selectedShape.type === 'circle'
      ? { width: (selectedShape.rx ?? selectedShape.r) * 2, height: (selectedShape.ry ?? selectedShape.r) * 2 }
      : selectedShape.type === 'line'
        ? { width: Math.abs(selectedShape.x2 - selectedShape.x1), height: Math.abs(selectedShape.y2 - selectedShape.y1) }
        : { width: selectedShape.width, height: selectedShape.height };
  return (
    <div
      style={{
        width: '220px',
        boxSizing: 'border-box',
        borderLeft: '1px solid #ccc',
        background: '#f9fafb',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      <aside
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: '16px',
          textAlign: 'left',
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: '18px' }}>{t.propertiesTitle}</h2>
        {tool === 'freehand' && (
          <label className="creative-setting">
            {c.brush}
            <select value={brushStyle} onChange={(event) => {
              const value = event.target.value;
              if (isBrushStyle(value)) onBrushStyleChange(value);
            }}>
              <option value="plain">{c.plain}</option>
              <option value="dots">{c.dots}</option>
              <option value="rainbow">{c.rainbow}</option>
              <option value="glitter">{c.glitter}</option>
            </select>
          </label>
        )}
        {tool === 'stamp' && (
          <label className="creative-setting">
            {c.stamp}
            <select value={stampStyle} onChange={(event) => {
              const value = event.target.value;
              if (value === 'heart' || value === 'star' || value === 'paw' || value === 'rabbit'
                || value === 'cat' || value === 'dog' || value === 'unicorn' || value === 'balloon' || value === 'hat') onStampStyleChange(value);
            }}>
              <option value="heart">{c.heart}</option>
              <option value="star">{c.star}</option>
              <option value="paw">{c.paw}</option>
              <option value="rabbit">{c.rabbit}</option>
              <option value="cat">{c.cat}</option>
              <option value="dog">{c.dog}</option>
              <option value="unicorn">{c.unicorn}</option>
              <option value="balloon">{c.balloon}</option>
              <option value="hat">{c.hat}</option>
            </select>
          </label>
        )}
        {shapeColorParts.length > 0 && (
          <section className="properties-color-parts">
            <h3>{t.adjustObjectColors}</h3>
            <div className="properties-color-parts-list">
              {shapeColorParts.map(({ key, color }) => (
                <label key={key} className="properties-color-part">
                  <span>{t.colorPartLabels[key]}</span>
                  <input
                    type="color"
                    value={color}
                    aria-label={t.colorPartLabels[key]}
                    onChange={(event) => onPartColorChange(key, event.target.value)}
                  />
                </label>
              ))}
            </div>
          </section>
        )}
        {selectionCount <= 1 && (
        <div className="properties-color-setting" style={{ margin: '0 0 16px' }}>
          <ColorPicker
            color={displayedPenColor}
            onColorChange={onColorChange}
            opacity={displayedShapeOpacity}
            onOpacityChange={onShapeOpacityChange}
            language={language}
            showPalette={selectedShape?.type !== 'rainbow'}
          />
        </div>
        )}
        {showsPenWidth && (
          <div className="pen-width-setting" style={{ margin: '0 0 16px' }}>
            <label htmlFor="pen-width-slider">{t.penThickness}</label>
            <div className="pen-width-slider-row">
              <span className="pen-width-endpoint pen-width-small" aria-hidden="true" />
              <input
                id="pen-width-slider"
                type="range"
                min={4}
                max={32}
                step={2}
                value={displayedPenWidth}
                aria-label={t.penThickness}
                onChange={(event) => onPenWidthChange(Number(event.target.value))}
              />
              <span className="pen-width-endpoint pen-width-large" aria-hidden="true" />
            </div>
            <svg className="pen-width-preview" viewBox="0 0 100 40" aria-hidden="true">
              <line
                x1="14"
                y1="20"
                x2="86"
                y2="20"
                stroke={displayedPenColor}
                strokeWidth={displayedPenWidth}
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
        {!selectedShape ? (
          selectionCount > 1 ? <p>{t.multipleSelected(selectionCount)}</p> : showsPenWidth ? null : <p>{t.noSelection}</p>
        ) : (
          <>
            <button
              type="button"
              className="properties-advanced-toggle"
              aria-expanded={showAdvanced}
              aria-controls="advanced-properties"
              onClick={() => setShowAdvanced((show) => !show)}
            >
              {showAdvanced ? t.hideAdvancedProperties : t.showAdvancedProperties}
            </button>
            {position && (
              <div id="advanced-properties" hidden={!showAdvanced}>
                {(['x', 'y'] as const).map((axis) => (
                  <label key={axis} style={{ display: 'block', marginBottom: '12px' }}>
                    {axis === 'x' ? t.xPosition : t.yPosition}
                    <input
                      type="number"
                      value={position[axis]}
                      onChange={(event) => onPositionChange(axis, Number(event.target.value))}
                      style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                    />
                  </label>
                ))}
                {size && (['width', 'height'] as const).map((dimension) => (
                  <label key={dimension} style={{ display: 'block', marginBottom: '12px' }}>
                    {dimension === 'width' ? t.width : t.height}
                    <input
                      type="number"
                      min={selectedShape.type === 'line' ? 0 : 10}
                      value={size[dimension]}
                      onChange={(event) => onSizeChange(dimension, Number(event.target.value))}
                      style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                    />
                  </label>
                ))}
                <label style={{ display: 'block', marginBottom: '12px' }}>
                  {t.rotation}: {Math.round(selectedShape.rotation ?? 0)}°
                  <input
                    type="range"
                    min={0}
                    max={359}
                    step={1}
                    value={Math.round(selectedShape.rotation ?? 0)}
                    aria-label={t.rotation}
                    onChange={(event) => onRotationChange(Number(event.target.value))}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>
              </div>
            )}
            {selectedShape.type === 'text' ? (
              <>
                <label style={{ display: 'block', marginBottom: '12px' }}>
                  {t.text}
                  <input
                    type="text"
                    value={selectedShape.text}
                    onChange={(e) => onTextChange(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>

                <label style={{ display: 'block', marginBottom: '12px' }}>
                  {t.textSize}
                  <input
                    type="number"
                    min={8}
                    value={selectedShape.fontSize}
                    onChange={(e) => onTextSizeChange(Number(e.target.value))}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  />
                </label>

                <label style={{ display: 'block', marginBottom: '12px' }}>
                  {t.fontFamily}
                  <select
                    value={selectedShape.fontFamily ?? 'Arial, sans-serif'}
                    onChange={(event) => {
                      const selectedFont = textFontFamilies.find(({ value }) => value === event.target.value);
                      if (selectedFont) onTextFontChange(selectedFont.value);
                    }}
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
                  >
                    {textFontFamilies.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : null}

            <label style={{ display: 'block', marginBottom: '12px' }}>
              {t.layer}
              <select
                value={selectedShape.layer}
                onChange={(e) => onLayerChange(Number(e.target.value) as Layer)}
                style={{ width: '100%', boxSizing: 'border-box', marginTop: '4px' }}
              >
                {[1, 2, 3, 4, 5].map((layer) => (
                  <option key={layer} value={layer}>{t.layerOption(layer)}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </aside>
      {hasSelection && (
        <div style={{ padding: '12px 16px 16px', borderTop: '1px solid #e2e8f0', background: '#f9fafb' }}>
          <button
            type="button"
            className="properties-delete-button"
            onClick={onDeleteSelected}
            style={{
              width: '100%',
              minHeight: '44px',
              border: '2px solid #fecaca',
              borderRadius: '10px',
              background: '#fff7f7',
              color: '#b91c1c',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            🗑️ {t.deleteSelected}
          </button>
        </div>
      )}
    </div>
  );
}
