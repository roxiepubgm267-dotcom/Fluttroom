import { useEffect } from 'react';

interface BottomSheetProps {
  title: string;
  closeLabel: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function BottomSheet({ title, closeLabel, open, onClose, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="kar-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="kar-sh">
        <div className="kar-hd">
          <b className="serif">{title}</b>
          <button type="button" className="kar-ib" aria-label={closeLabel} onClick={onClose}>
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
