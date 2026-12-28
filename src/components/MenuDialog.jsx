import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export function MenuDialog({ title, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = previous; };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={onClose} className="fixed inset-0 m-auto p-0 w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] overflow-hidden rounded-lg border border-border bg-surface text-on-surface shadow-xl backdrop:bg-on-surface/50">
      <div className="flex max-h-[calc(100dvh-2rem-2px)] flex-col">
        <header className="shrink-0 flex items-center justify-between gap-space-3 border-b border-border p-space-4 sm:px-space-6">
          <h2 id={titleId} className="font-title text-title-lg">{title}</h2>
          <button type="button" onClick={onClose} aria-label={`關閉${title}`} className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-md hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-focus"><X aria-hidden="true" className="w-5 h-5" /></button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
