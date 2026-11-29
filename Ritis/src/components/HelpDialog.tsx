import { useLayoutEffect, useRef } from 'react';
import { translations, type Language } from '../i18n';

interface HelpDialogProps {
  language: Language;
  onClose: () => void;
}

export function HelpDialog({ language, onClose }: HelpDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = translations[language];
  const shortcuts = [
    { label: t.copySelected, keys: 'Ctrl / Cmd + C' },
    { label: t.pasteSelected, keys: 'Ctrl / Cmd + V' },
    { label: t.deleteSelected, keys: 'Delete / Backspace' },
    { label: t.duplicateSelected, keys: 'Ctrl / Cmd + D' },
    { label: t.undo, keys: 'Ctrl / Cmd + Z' },
    { label: t.redo, keys: 'Ctrl / Cmd + Y, Ctrl / Cmd + Shift + Z' },
  ];

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    closeButtonRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="restart-dialog help-dialog"
      aria-modal="true"
      aria-labelledby="help-dialog-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="help-dialog-title">{t.helpTitle}</h2>
      <p>{t.helpIntro}</p>
      <dl className="help-shortcuts">
        {shortcuts.map(({ label, keys }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd><kbd>{keys}</kbd></dd>
          </div>
        ))}
      </dl>
      <button
        ref={closeButtonRef}
        type="button"
        className="restart-dialog-button restart-dialog-confirm help-close"
        onClick={onClose}
      >
        {t.closeAbout}
      </button>
    </dialog>
  );
}
