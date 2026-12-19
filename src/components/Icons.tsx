import type { BottomToolId, EditSubTabId } from '../types/editor';

export const FLUTTROOM_LOGO_SRC = '/assets/aistudio/41740-karisigi_60224d85.png';

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src={FLUTTROOM_LOGO_SRC}
      alt="Fluttroom"
      className={`kar-logo-img ${className}`.trim()}
      draggable={false}
    />
  );
}

function SvgIcon({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function BottomToolIcon({ id }: { id: BottomToolId }) {
  switch (id) {
    case 'auto':
      return (
        <SvgIcon>
          <path d="M5 19L16 8" />
          <path d="M15 4l1 2.2L18.2 7 16 7.8 15 10l-1-2.2L11.8 7 14 6.2z" />
          <path d="M19 13l.6 1.4L21 15l-1.4.6L19 17l-.6-1.4L17 15l1.4-.6z" />
        </SvgIcon>
      );
    case 'presets':
      return (
        <SvgIcon>
          <rect x="3.5" y="4.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="4.5" width="7" height="7" rx="1.5" />
          <rect x="3.5" y="14.5" width="7" height="5.5" rx="1.5" />
          <rect x="13.5" y="14.5" width="7" height="5.5" rx="1.5" />
        </SvgIcon>
      );
    case 'crop':
      return (
        <SvgIcon>
          <path d="M6 2v16h16M2 6h16v16" />
        </SvgIcon>
      );
    case 'edit':
      return (
        <SvgIcon>
          <path d="M4 7h8M18 7h2M4 17h2M12 17h8" />
          <circle cx="15" cy="7" r="2.2" />
          <circle cx="9" cy="17" r="2.2" />
        </SvgIcon>
      );
    case 'mask':
      return (
        <SvgIcon>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
        </SvgIcon>
      );
    case 'remove':
      return (
        <SvgIcon>
          <path d="M7 20h10" />
          <path d="M16.5 4.5l3 3L10 17H7v-3l9.5-9.5z" />
        </SvgIcon>
      );
  }
}

export function EditSubTabIcon({ id }: { id: EditSubTabId }) {
  switch (id) {
    case 'light':
      return (
        <SvgIcon>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
        </SvgIcon>
      );
    case 'color':
      return (
        <SvgIcon>
          <path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" />
        </SvgIcon>
      );
    case 'blur':
      return (
        <SvgIcon>
          <circle cx="12" cy="12" r="3" />
          <circle cx="12" cy="12" r="7" strokeDasharray="2 2.5" />
          <circle cx="12" cy="12" r="10" strokeDasharray="1.5 3" />
        </SvgIcon>
      );
    case 'fx':
      return (
        <SvgIcon>
          <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
        </SvgIcon>
      );
    case 'detail':
      return (
        <SvgIcon>
          <path d="M12 4l9 15H3z" />
        </SvgIcon>
      );
    case 'optics':
      return (
        <SvgIcon>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4" />
        </SvgIcon>
      );
    case 'profiles':
      return (
        <SvgIcon>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 5v14M17 5v14M3 9h4M17 9h4M3 15h4M17 15h4" />
        </SvgIcon>
      );
  }
}

export function SettingsIcon() {
  return <BottomToolIcon id="edit" />;
}

export function BackIcon() {
  return (
    <SvgIcon className="rtl-flip">
      <path d="M15 5l-7 7 7 7" />
    </SvgIcon>
  );
}

export function UndoIcon() {
  return (
    <SvgIcon className="rtl-flip">
      <path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
    </SvgIcon>
  );
}

export function RedoIcon() {
  return (
    <SvgIcon className="rtl-flip">
      <path d="M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
    </SvgIcon>
  );
}

export function CompareIcon() {
  return (
    <SvgIcon>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M12 4v16" />
      <path d="M6 12h3M15 12h3" />
    </SvgIcon>
  );
}

export function ShareIcon() {
  return (
    <SvgIcon>
      <path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" />
      <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
    </SvgIcon>
  );
}

export function DownloadIcon() {
  return (
    <SvgIcon>
      <path d="M12 3v12M7.5 10.5L12 15l4.5-4.5" />
      <path d="M5 18h14" />
    </SvgIcon>
  );
}

export function MoreIcon() {
  return (
    <SvgIcon>
      <path d="M5 12h.01M12 12h.01M19 12h.01" />
    </SvgIcon>
  );
}

export function GlobeIcon() {
  return (
    <SvgIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
    </SvgIcon>
  );
}

export function PlusIcon() {
  return (
    <SvgIcon>
      <path d="M12 5v14M5 12h14" />
    </SvgIcon>
  );
}
