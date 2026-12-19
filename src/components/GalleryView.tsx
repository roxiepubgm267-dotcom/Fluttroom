import type { RefObject } from 'react';
import { formatLocalizedDate, formatLocalizedNumber } from '../lib/format';
import { formatMessage, type TranslationDict } from '../lib/i18n';
import type { PhotoRecord } from '../types/editor';
import { BrandLogo, GlobeIcon, SettingsIcon } from './Icons';

interface GalleryViewProps {
  photos: PhotoRecord[];
  t: TranslationDict;
  locale: string;
  languageCode: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onAddPhotoClick: () => void;
  onAddFiles: (files: File[]) => void;
  onSelectPhoto: (photo: PhotoRecord) => void;
  onOpenSettings: () => void;
  onOpenLanguage: () => void;
}

export function GalleryView({
  photos,
  t,
  locale,
  languageCode,
  fileInputRef,
  onAddPhotoClick,
  onAddFiles,
  onSelectPhoto,
  onOpenSettings,
  onOpenLanguage,
}: GalleryViewProps) {
  const sorted = [...photos].sort((a, b) => b.t - a.t);

  return (
    <main className="kar-view" data-testid="gallery-view">
      <header className="kar-header">
        <div className="kar-brand">
          <BrandLogo className="kar-header-logo" />
          <div>
            <b className="serif">{t.appName}</b>
            <small>
              {photos.length > 0
                ? `${t.studioSubtitle} · ${formatMessage(t.photoCount, {
                    count: formatLocalizedNumber(photos.length, locale, 0),
                  })}`
                : t.studioSubtitle}
            </small>
          </div>
        </div>
        <div className="kar-header-actions">
          <button
            type="button"
            className="kar-lang-btn"
            aria-label={t.languageTitle}
            onClick={onOpenLanguage}
          >
            <GlobeIcon />
            <span>{languageCode.toUpperCase()}</span>
          </button>
          <button
            type="button"
            className="kar-ib"
            aria-label={t.settings}
            onClick={onOpenSettings}
          >
            <SettingsIcon />
          </button>
        </div>
      </header>

      <div
        className={`kar-grid-wrap ${sorted.length ? 'grid-mode' : 'empty-mode'}`}
        data-testid="photo-grid"
      >
        {!sorted.length ? (
          <div>
            <BrandLogo className="kar-empty-logo" />
            <h2 className="serif">{t.emptyHeading}</h2>
            <p>{t.emptyBody}</p>
          </div>
        ) : (
          sorted.map((record) => (
            <button
              key={record.id}
              type="button"
              className="kar-th"
              title={formatLocalizedDate(record.t, locale)}
              aria-label={formatMessage(t.editPhotoAria, { name: record.name })}
              onClick={() => onSelectPhoto(record)}
            >
              <img alt="" src={record.thumb} />
            </button>
          ))
        )}
      </div>

      <button type="button" className="kar-fab" onClick={onAddPhotoClick}>
        {t.addPhoto}
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        aria-label={t.addPhoto}
        onChange={(e) => {
          const list = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          if (list.length) onAddFiles(list);
        }}
      />
    </main>
  );
}
