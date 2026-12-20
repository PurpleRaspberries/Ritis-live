// Visar ritverktyg, figurmeny och inställningar för canvasbakgrunden.
// Skickar användarens val samt filåtgärder vidare till App.
import { useEffect, useRef, useState } from 'react';
import type { Layer, Tool } from '../types';
import { translations, type Language } from '../i18n';
import { BackgroundSettingsDialog } from './BackgroundSettingsDialog';
import { AboutDialog } from './AboutDialog';
import { HelpDialog } from './HelpDialog';
import { creativeTranslations } from '../creativeTranslations';
import { coloringPictures, type ColoringPicture } from '../utils/coloringPictures';
import { tracingPictures, type TracingPicture } from '../utils/tracingPictures';

interface ToolbarProps {
  tool: Tool;
  setTool: (tool: Tool) => void;
  hasSelection: boolean;
  canGroup: boolean;
  canUngroup: boolean;
  onGroup: () => void;
  onUngroup: () => void;
  multiSelect: boolean;
  onMultiSelectChange: (enabled: boolean) => void;
  canUndo: boolean;
  canRedo: boolean;
  onDuplicateSelected: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onRestartRequest: () => void;
  onSaveExport: () => void;
  onOpenFile: (file: File) => void;
  activeLayer: Layer;
  onLayerChange: (layer: Layer) => void;
  language: Language;
  onLanguageChange: (language: Language) => void;
  backgroundColor: string;
  backgroundTransparent: boolean;
  backgroundOpacity: number;
  onBackgroundColorChange: (color: string) => void;
  onBackgroundTransparentChange: (transparent: boolean) => void;
  onBackgroundOpacityChange: (opacity: number) => void;
  gridEnabled: boolean;
  gridSize: number;
  onGridEnabledChange: (enabled: boolean) => void;
  onGridSizeChange: (size: number) => void;
  symmetry: boolean;
  onSymmetryChange: (enabled: boolean) => void;
  onColoringPicture: (picture: ColoringPicture) => void;
  onTracingPicture: (picture: TracingPicture) => void;
  hasTracingGuides: boolean;
  onClearTracingGuides: () => void;
}

const basicShapeTools: Array<{ tool: Tool; icon: string }> = [
  { tool: 'freehand', icon: '✏️' },
  { tool: 'eraser', icon: '🧽' },
  { tool: 'fill', icon: '🪣' },
  { tool: 'stamp', icon: '🐾' },
  { tool: 'rect', icon: '🟦' },
  { tool: 'circle', icon: '🔵' },
  { tool: 'line', icon: '〰️' },
  { tool: 'text', icon: '🔤' },
  { tool: 'spiderweb', icon: '🕸️' },
];

const shapeTools: Array<{ tool: Tool; icon: string }> = [
  { tool: 'heart', icon: '❤️' },
  { tool: 'rabbit', icon: '🐰' },
  { tool: 'cat', icon: '🐱' },
  { tool: 'dog', icon: '🐶' },
  { tool: 'rainbow', icon: '🌈' },
  { tool: 'cloud', icon: '☁️' },
  { tool: 'unicorn', icon: '🦄' },
  { tool: 'sun', icon: '☀️' },
  { tool: 'star', icon: '⭐' },
  { tool: 'gingerbread', icon: '🍪' },
  { tool: 'flower', icon: '🌼' },
  { tool: 'leaf', icon: '🍃' },
];

const languages: Language[] = ['sv', 'en', 'de', 'da', 'es', 'fr', 'zh', 'pt'];

function LanguageFlag({ language }: { language: Language }) {
  if (language === 'pt') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#006600" d="M0 0h24v40H0z" />
        <path fill="#ff0000" d="M24 0h36v40H24z" />
        <circle fill="#ffcc00" cx="24" cy="20" r="8" />
        <path fill="#fff" d="M20 14h8v9h-8z" />
        <path fill="#c8102e" d="M21 15h6v7h-6z" />
      </svg>
    );
  }

  if (language === 'es') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#aa151b" d="M0 0h60v40H0z" />
        <path fill="#f1bf00" d="M0 10h60v20H0z" />
        <path fill="#fff" stroke="#aa151b" strokeWidth="1" d="M18 16h8v8l-4 3-4-3z" />
        <path fill="#aa151b" d="M18 16h4v4h-4zM22 20h4v4h-4z" />
        <path fill="#aa151b" d="M18 14h8l-1 2h-6zM16 17h1v8h-1zM27 17h1v8h-1z" />
      </svg>
    );
  }

  if (language === 'fr') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#002395" d="M0 0h20v40H0z" />
        <path fill="#fff" d="M20 0h20v40H20z" />
        <path fill="#ed2939" d="M40 0h20v40H40z" />
      </svg>
    );
  }

  if (language === 'zh') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#de2910" d="M0 0h60v40H0z" />
        <g fill="#ffde00">
          <path d="m10 3 1.18 3.63H15l-3.09 2.24 1.18 3.63L10 10.26 6.91 12.5l1.18-3.63L5 6.63h3.82z" />
          <path d="m20 2 .35 1.09h1.15l-.93.67.36 1.09L20 4.18l-.93.67.36-1.09-.93-.67h1.15z" />
          <path d="m24 6 .35 1.09h1.15l-.93.67.36 1.09L24 8.18l-.93.67.36-1.09-.93-.67h1.15z" />
          <path d="m24 12 .35 1.09h1.15l-.93.67.36 1.09L24 14.18l-.93.67.36-1.09-.93-.67h1.15z" />
          <path d="m20 16 .35 1.09h1.15l-.93.67.36 1.09L20 18.18l-.93.67.36-1.09-.93-.67h1.15z" />
        </g>
      </svg>
    );
  }
  if (language === 'sv') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#006aa7" d="M0 0h60v40H0z" />
        <path fill="#fecc00" d="M18 0h8v40h-8zM0 16h60v8H0z" />
      </svg>
    );
  }

  if (language === 'de') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path d="M0 0h60v13.34H0z" />
        <path fill="#d00" d="M0 13.34h60v13.33H0z" />
        <path fill="#ffce00" d="M0 26.67h60V40H0z" />
      </svg>
    );
  }

  if (language === 'da') {
    return (
      <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
        <path fill="#c8102e" d="M0 0h60v40H0z" />
        <path fill="#fff" d="M18 0h6v40h-6zM0 17h60v6H0z" />
      </svg>
    );
  }

  return (
    <svg className="language-flag" viewBox="0 0 60 40" aria-hidden="true">
      <path fill="#012169" d="M0 0h60v40H0z" />
      <path stroke="#fff" strokeWidth="9" d="m0 0 60 40M60 0 0 40" />
      <path stroke="#c8102e" strokeWidth="4" d="m0 0 60 40M60 0 0 40" />
      <path stroke="#fff" strokeWidth="14" d="M30 0v40M0 20h60" />
      <path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
    </svg>
  );
}

function hexToRgbaPreview(hex: string, opacity: number): string {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return hex;
  return `rgba(${parseInt(normalized.slice(0, 2), 16)}, ${parseInt(normalized.slice(2, 4), 16)}, ${parseInt(normalized.slice(4, 6), 16)}, ${opacity})`;
}

export function Toolbar({
  tool,
  setTool,
  hasSelection,
  canGroup,
  canUngroup,
  onGroup,
  onUngroup,
  multiSelect,
  onMultiSelectChange,
  canUndo,
  canRedo,
  onDuplicateSelected,
  onUndo,
  onRedo,
  onRestartRequest,
  onSaveExport,
  onOpenFile,
  activeLayer,
  onLayerChange,
  language,
  onLanguageChange,
  backgroundColor,
  backgroundTransparent,
  backgroundOpacity,
  onBackgroundColorChange,
  onBackgroundTransparentChange,
  onBackgroundOpacityChange,
  gridEnabled,
  gridSize,
  onGridEnabledChange,
  onGridSizeChange,
  symmetry,
  onSymmetryChange,
  onColoringPicture,
  onTracingPicture,
  hasTracingGuides,
  onClearTracingGuides,
}: ToolbarProps) {
  const t = translations[language];
  const c = creativeTranslations[language];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const shapeMenuRef = useRef<HTMLDetailsElement>(null);
  const basicShapeMenuRef = useRef<HTMLDetailsElement>(null);
  const editMenuRef = useRef<HTMLDetailsElement>(null);
  const moreMenuRef = useRef<HTMLDetailsElement>(null);
  const languageMenuRef = useRef<HTMLDetailsElement>(null);
  const coloringMenuRef = useRef<HTMLDetailsElement>(null);
  const tracingMenuRef = useRef<HTMLDetailsElement>(null);
  const [backgroundDialogOpen, setBackgroundDialogOpen] = useState(false);
  const [aboutDialogOpen, setAboutDialogOpen] = useState(false);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);

  // Stäng öppna menyer när klicket sker utanför dem, men låt menyinnehållet vara interaktivt.
  useEffect(() => {
    const closeMenusOnOutsideClick = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;

      [
        moreMenuRef.current,
        languageMenuRef.current,
        shapeMenuRef.current,
        basicShapeMenuRef.current,
        editMenuRef.current,
        coloringMenuRef.current,
        tracingMenuRef.current,
      ].forEach((menu) => {
        if (menu?.open && !menu.contains(target)) {
          menu.open = false;
        }
      });
    };

    document.addEventListener('pointerdown', closeMenusOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeMenusOnOutsideClick);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onOpenFile(file);
      e.target.value = '';
    }
  };

  const handleShapeToolSelect = (shapeTool: Tool) => {
    setTool(shapeTool);
    if (basicShapeMenuRef.current) basicShapeMenuRef.current.open = false;
    if (shapeMenuRef.current) shapeMenuRef.current.open = false;
  };

  const handleMoreMenuAction = (action: () => void) => {
    if (moreMenuRef.current) moreMenuRef.current.open = false;
    action();
  };

  const handleLanguageSelect = (nextLanguage: Language) => {
    if (languageMenuRef.current) languageMenuRef.current.open = false;
    onLanguageChange(nextLanguage);
  };

  const handleEditMenuAction = (action: () => void) => {
    if (editMenuRef.current) editMenuRef.current.open = false;
    action();
  };

  return (
    <header className="toolbar">
      <div className="toolbar-main">
        <div className="toolbar-heading">
          <h1 className="toolbar-title">{t.appTitle}</h1>
          <p className="toolbar-instruction" aria-live="polite">{t.activeTool}: {t.toolLabels[tool]}</p>
          {tool === 'select' && multiSelect && <p className="toolbar-instruction">{t.multiSelect}</p>}
          <p className="toolbar-instruction" aria-live="polite">{t.toolInstructions[tool]}</p>
        </div>
        <div className="toolbar-tools" role="group" aria-label={t.toolsAriaLabel}>
          <details ref={editMenuRef} className="toolbar-shapes-menu toolbar-edit-menu">
            <summary className={`toolbar-tool toolbar-shapes-trigger${tool === 'select' ? ' is-active' : ''}`}>
              <span className="toolbar-tool-icon" aria-hidden="true">✂️</span>
              <span>{t.editing}</span>
            </summary>
            <div className="toolbar-shapes-panel toolbar-edit-panel" role="group" aria-label={t.editing}>
              <button
                type="button"
                className={`toolbar-tool${tool === 'select' ? ' is-active' : ''}`}
                onClick={() => handleEditMenuAction(() => setTool('select'))}
                aria-pressed={tool === 'select'}
              >
                <span className="toolbar-tool-icon" aria-hidden="true">👆</span>
                <span>{t.toolLabels.select}</span>
              </button>
              {tool === 'select' && (
                <button
                  type="button"
                  className={`toolbar-tool${multiSelect ? ' is-active' : ''}`}
                  aria-pressed={multiSelect}
                  title={t.multiSelectHint}
                  onClick={() => handleEditMenuAction(() => onMultiSelectChange(!multiSelect))}
                >
                  <span>{t.multiSelect}</span>
                </button>
              )}
              <button
                type="button"
                className="toolbar-tool"
                onClick={() => handleEditMenuAction(onUndo)}
                disabled={!canUndo}
                aria-keyshortcuts="Control+Z Meta+Z"
              >
                <span className="toolbar-tool-icon" aria-hidden="true">↶</span>
                <span>{t.undo}</span>
              </button>
              <button
                type="button"
                className="toolbar-tool"
                onClick={() => handleEditMenuAction(onRedo)}
                disabled={!canRedo}
                aria-keyshortcuts="Control+Y Control+Shift+Z Meta+Y Meta+Shift+Z"
              >
                <span className="toolbar-tool-icon" aria-hidden="true">↷</span>
                <span>{t.redo}</span>
              </button>
              {hasSelection && (
                <button
                  type="button"
                  className="toolbar-tool"
                  onClick={() => handleEditMenuAction(onDuplicateSelected)}
                  aria-keyshortcuts="Control+D Meta+D"
                >
                  <span className="toolbar-tool-icon" aria-hidden="true">📋</span>
                  <span>{t.duplicateSelected}</span>
                </button>
              )}
              {canGroup && (
                <button type="button" className="toolbar-tool" onClick={() => handleEditMenuAction(onGroup)}>
                  <span>{t.groupSelected}</span>
                </button>
              )}
              {canUngroup && (
                <button type="button" className="toolbar-tool" onClick={() => handleEditMenuAction(onUngroup)}>
                  <span>{t.ungroupSelected}</span>
                </button>
              )}
            </div>
          </details>
          <details ref={basicShapeMenuRef} className="toolbar-shapes-menu">
            <summary className={`toolbar-tool toolbar-shapes-trigger${basicShapeTools.some(({ tool: shapeTool }) => shapeTool === tool) ? ' is-active' : ''}`}>
              <span className="toolbar-tool-icon" aria-hidden="true">🔷</span>
              <span>{t.basicShapes}</span>
            </summary>
            <div className="toolbar-shapes-panel" role="group" aria-label={t.additionalBasicShapes}>
              {basicShapeTools.map(({ tool: shapeTool, icon }) => (
                <button
                  key={shapeTool}
                  type="button"
                  className={`toolbar-tool${tool === shapeTool ? ' is-active' : ''}`}
                  onClick={() => handleShapeToolSelect(shapeTool)}
                  aria-pressed={tool === shapeTool}
                >
                  <span className="toolbar-tool-icon" aria-hidden="true">{icon}</span>
                  <span>{t.toolLabels[shapeTool]}</span>
                </button>
              ))}
            </div>
          </details>
          <details ref={shapeMenuRef} className="toolbar-shapes-menu">
            <summary className={`toolbar-tool toolbar-shapes-trigger${shapeTools.some(({ tool: shapeTool }) => shapeTool === tool) ? ' is-active' : ''}`}>
              <span className="toolbar-tool-icon" aria-hidden="true">✨</span>
              <span>{t.figures}</span>
            </summary>
            <div className="toolbar-shapes-panel" role="group" aria-label={t.additionalFigures}>
              {shapeTools.map(({ tool: shapeTool, icon }) => (
                <button
                  key={shapeTool}
                  type="button"
                  className={`toolbar-tool${tool === shapeTool ? ' is-active' : ''}`}
                  onClick={() => handleShapeToolSelect(shapeTool)}
                  aria-pressed={tool === shapeTool}
                >
                  <span className="toolbar-tool-icon" aria-hidden="true">{icon}</span>
                  <span>{t.toolLabels[shapeTool]}</span>
                </button>
              ))}
            </div>
          </details>
          <button type="button" className={`toolbar-tool${symmetry ? ' is-active' : ''}`}
            onClick={() => onSymmetryChange(!symmetry)} aria-pressed={symmetry}>
            <span className="toolbar-tool-icon" aria-hidden="true">🪞</span>
            <span>{c.symmetry}</span>
          </button>
          <details ref={coloringMenuRef} className="toolbar-shapes-menu">
            <summary className="toolbar-tool toolbar-shapes-trigger">
              <span className="toolbar-tool-icon" aria-hidden="true">🎨</span>
              <span>{c.coloring}</span>
            </summary>
            <div className="toolbar-shapes-panel" role="group" aria-label={c.coloring}>
              {coloringPictures.map(({ picture, icon }) => (
                <button key={picture} type="button" className="toolbar-tool" onClick={() => {
                  if (coloringMenuRef.current) coloringMenuRef.current.open = false;
                  onColoringPicture(picture);
                }}>
                  <span className="toolbar-tool-icon" aria-hidden="true">{icon}</span>
                  <span>{c[picture]}</span>
                </button>
              ))}
            </div>
          </details>
          <details ref={tracingMenuRef} className="toolbar-shapes-menu toolbar-tracing-menu">
            <summary className="toolbar-tool toolbar-shapes-trigger">
              <span className="toolbar-tool-icon" aria-hidden="true">✍️</span>
              <span>{c.tracing}</span>
            </summary>
            <div className="toolbar-shapes-panel" role="group" aria-label={c.tracing}>
              {tracingPictures.map(({ picture, icon }) => (
                <button key={picture} type="button" className="toolbar-tool" onClick={() => {
                  if (tracingMenuRef.current) tracingMenuRef.current.open = false;
                  onTracingPicture(picture);
                }}>
                  <span className="toolbar-tool-icon" aria-hidden="true">{icon}</span>
                  <span>{c[picture]}</span>
                </button>
              ))}
              {hasTracingGuides && (
                <button type="button" className="toolbar-tool" onClick={() => {
                  if (tracingMenuRef.current) tracingMenuRef.current.open = false;
                  onClearTracingGuides();
                }}>
                  <span className="toolbar-tool-icon" aria-hidden="true">🧹</span>
                  <span>{c.clearTracing}</span>
                </button>
              )}
            </div>
          </details>
          <button
            type="button"
            className="toolbar-tool toolbar-reset"
            onClick={onRestartRequest}
            aria-label={t.restartAriaLabel}
          >
            <span className="toolbar-tool-icon" aria-hidden="true">🧹</span>
            <span>{t.restart}</span>
          </button>
        </div>
      </div>

      <details ref={moreMenuRef} className="toolbar-more">
        <summary>⚙️ {t.moreOptions}</summary>
        <div className="toolbar-more-panel">
          <label className="toolbar-setting">
            {t.layer}
            <select
              value={activeLayer}
              onChange={(e) => handleMoreMenuAction(() => onLayerChange(Number(e.target.value) as Layer))}
            >
              {[1, 2, 3, 4, 5].map((layer) => (
                <option key={layer} value={layer}>{t.layerOption(layer)}</option>
              ))}
            </select>
          </label>

          <label className="toolbar-background-toggle">
            <input
              type="checkbox"
              checked={gridEnabled}
              onChange={(event) => onGridEnabledChange(event.target.checked)}
            />
            <span>{t.gridEnabled}</span>
          </label>

          <label className="toolbar-setting">
            {t.gridSpacing}: {gridSize} px
            <input
              type="range"
              min={1}
              max={40}
              step={1}
              value={gridSize}
              disabled={!gridEnabled}
              onChange={(event) => onGridSizeChange(Number(event.target.value))}
            />
          </label>

          <button
            type="button"
            className="toolbar-background-open"
            onClick={() => handleMoreMenuAction(() => setBackgroundDialogOpen(true))}
          >
            <span
              className={`toolbar-background-preview${backgroundTransparent ? ' is-transparent' : ''}`}
              style={backgroundTransparent ? undefined : { backgroundColor: hexToRgbaPreview(backgroundColor, backgroundOpacity) }}
              aria-hidden="true"
            />
            <span>{backgroundTransparent ? t.transparentBackground : t.backgroundColor}</span>
          </button>

          <div className="toolbar-actions">
            <button type="button" onClick={() => handleMoreMenuAction(onSaveExport)}>💾 {t.saveOrExport}</button>
            <button type="button" onClick={() => handleMoreMenuAction(() => fileInputRef.current?.click())}>📂 {t.openDrawing}</button>
            <button type="button" onClick={() => handleMoreMenuAction(() => setHelpDialogOpen(true))}>❔ {t.help}</button>
            <button type="button" onClick={() => handleMoreMenuAction(() => setAboutDialogOpen(true))}>ℹ️ {t.about}</button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="toolbar-file-input"
          />
        </div>
      </details>
      <details ref={languageMenuRef} className="toolbar-language-menu">
        <summary
          className="toolbar-language-trigger"
          aria-label={`${t.languageAriaLabel}: ${t.languageNames[language]}`}
          title={t.languageNames[language]}
        >
          <LanguageFlag language={language} />
        </summary>
        <div className="toolbar-language-panel" role="group" aria-label={t.languageAriaLabel}>
          {languages.map((option) => (
            <button
              key={option}
              type="button"
              className={option === language ? 'is-selected' : undefined}
              aria-pressed={option === language}
              onClick={() => handleLanguageSelect(option)}
            >
              <LanguageFlag language={option} />
              <span>{t.languageNames[option]}</span>
            </button>
          ))}
        </div>
      </details>
      {backgroundDialogOpen && (
        <BackgroundSettingsDialog
          language={language}
          backgroundColor={backgroundColor}
          backgroundTransparent={backgroundTransparent}
          backgroundOpacity={backgroundOpacity}
          onConfirm={(nextColor, nextTransparent, nextOpacity) => {
            onBackgroundColorChange(nextColor);
            onBackgroundTransparentChange(nextTransparent);
            onBackgroundOpacityChange(nextOpacity);
            setBackgroundDialogOpen(false);
          }}
          onCancel={() => setBackgroundDialogOpen(false)}
        />
      )}
      {aboutDialogOpen && (
        <AboutDialog
          language={language}
          onClose={() => setAboutDialogOpen(false)}
        />
      )}
      {helpDialogOpen && (
        <HelpDialog language={language} onClose={() => setHelpDialogOpen(false)} />
      )}
    </header>
  );
}
