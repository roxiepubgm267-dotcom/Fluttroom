export function Toast({ message }: { message: string | null }) {
  return (
    <div className={`kar-toast${message ? ' on' : ''}`} role="status" aria-live="polite">
      {message || ''}
    </div>
  );
}
