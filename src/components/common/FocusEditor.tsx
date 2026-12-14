import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface FocusEditorProps {
  title: string;
  description: string;
  formLabel: string;
  saveLabel: string;
  cancelLabel?: string;
  saveDisabled?: boolean;
  busy?: boolean;
  error?: string;
  onSave: () => void;
  onCancel: () => void;
  extraAction?: ReactNode;
  children: ReactNode;
}

export default function FocusEditor({
  title, description, formLabel, saveLabel, cancelLabel = '取消编辑', saveDisabled, busy,
  error, onSave, onCancel, extraAction, children,
}: FocusEditorProps) {
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return;
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      const currentForm = form.current;
      if (!currentForm || !currentForm.isConnected || !currentForm.getClientRects().length || currentForm.closest('[hidden], [inert]')) return;
      const openDialogs = Array.from(document.querySelectorAll('dialog[open]'));
      if (openDialogs.some((dialog) => !dialog.contains(currentForm))) return;
      event.preventDefault();
      if (!saveDisabled && !busy) onSave();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [saveDisabled, busy, onSave]);

  return (
    <form ref={form} className="focus-editor" autoComplete="off" aria-label={formLabel} aria-busy={busy || undefined} onSubmit={(event) => {
      event.preventDefault();
      if (!saveDisabled && !busy) onSave();
    }}>
      <header className="focus-editor-heading">
        <h2 ref={heading} tabIndex={-1}>{title}</h2>
        <p>{description}</p>
      </header>
      {children}
      <footer className="focus-editor-actions">
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="note-button" disabled={saveDisabled || busy}>{busy ? '保存中…' : saveLabel}</button>
        <button type="button" className="note-button secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</button>
        {extraAction}
      </footer>
    </form>
  );
}
