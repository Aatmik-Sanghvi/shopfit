import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: 'center' | 'drawer';
  children: ReactNode;
}

export default function Modal({ open, onClose, title, variant = 'center', children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const isDrawer = variant === 'drawer';

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-50 flex bg-stone-900/50 backdrop-blur-sm animate-fade-in ${
        isDrawer ? 'justify-end' : 'items-center justify-center p-4 md:p-8'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-full flex-col bg-stone-50 shadow-2xl ${
          isDrawer ? 'h-full w-full max-w-md animate-slide-in-right' : 'w-full max-w-4xl animate-scale-in rounded-3xl'
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="font-display text-xl text-stone-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn-ghost !p-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
