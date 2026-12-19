// Beskriver Ritis och dess ritfunktioner i en modal informationsruta.
import { useLayoutEffect, useRef } from 'react';
import versionHistory from '../../../UI_version.tmp?raw';
import { translations, type Language } from '../i18n';

const feedbackFormUrl = 'https://docs.google.com/forms/d/e/1FAIpQLScQaHTfUmSISuYj4rbFkE06-97Tf0y2CpiZvi01Lf74XBvy5g/viewform?usp=publish-editor';
const currentVersion = versionHistory.match(/^Aktuell version:\s*(.+)$/m)?.[1];

if (!currentVersion) {
  throw new Error('UI_version.tmp saknar raden "Aktuell version".');
}

interface AboutDialogProps {
  language: Language;
  onClose: () => void;
}

export function AboutDialog({ language, onClose }: AboutDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const t = translations[language];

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
      className="restart-dialog about-dialog"
      aria-modal="true"
      aria-labelledby="about-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }
      }}
    >
      <span className="restart-dialog-icon" aria-hidden="true">🎨</span>
      <h2 id="about-dialog-title">{t.aboutTitle}</h2>
      <p className="about-dialog-description">{t.aboutDescription}</p>
      <p className="about-dialog-version">Version {currentVersion}</p>
      <div className="about-dialog-actions">
        <a
          className="restart-dialog-button about-dialog-feedback"
          href={feedbackFormUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="restart-dialog-button-icon" aria-hidden="true">💬</span>
          {t.feedback}
        </a>
        <button
          ref={closeButtonRef}
          type="button"
          className="restart-dialog-button restart-dialog-confirm about-dialog-close"
          onClick={onClose}
        >
          {t.closeAbout}
        </button>
      </div>
    </dialog>
  );
}
