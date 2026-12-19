import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomSheet } from './components/BottomSheet';
import { EditorView } from './components/EditorView';
import { GalleryView } from './components/GalleryView';
import { SnowCanvas } from './components/SnowCanvas';
import { SplashScreen } from './components/SplashScreen';
import { Toast } from './components/Toast';
import {
  ConfirmSheet,
  MoreActionsSheet,
  SavePresetSheet,
} from './components/sheets/ActionSheets';
import { ExportSheet } from './components/sheets/ExportSheet';
import { LanguageSheet } from './components/sheets/LanguageSheet';
import { SettingsSheet } from './components/sheets/SettingsSheet';
import { formatLocalizedAngle, formatLocalizedNumber } from './lib/format';
import {
  EN_DICT,
  formatMessage,
  getLoadedDictionary,
  loadLocaleDictionary,
  type TranslationDict,
} from './lib/i18n';
import {
  applyEffects,
  applyGeometry,
  computeAutoAdjust,
  createDefaultEdit,
  decodeBitmap,
  detectAutoStraightenAngle,
  downsample,
  extractTone,
  mergeWithDefaultEdit,
} from './lib/imageProcessing';
import {
  findLanguageByCode,
  resolveEffectiveLanguageCode,
  resolveSystemLanguage,
  SYSTEM_LANG_CODE,
  type WorldLanguage,
} from './lib/languages';
import {
  applyPresetToState,
  createHistoryStack,
  pushHistoryStack,
  type HistoryStack,
} from './lib/presets';
import {
  clearAllPhotos,
  clearAppLocalData,
  deletePhoto,
  getAllPhotos,
  loadAppConfig,
  loadCopiedTone,
  loadCustomPresets,
  putPhoto,
  saveAppConfig,
  saveCopiedTone,
  saveCustomPresets,
} from './lib/storage';
import type {
  AppConfig,
  CustomPreset,
  EditState,
  ExportFormat,
  ExportSize,
  PhotoRecord,
  TonePresetData,
} from './types/editor';

type ActiveSheet =
  | null
  | { type: 'settings' }
  | { type: 'language' }
  | { type: 'more' }
  | { type: 'export'; highlightShare?: boolean }
  | { type: 'save-preset' }
  | { type: 'confirm-clear-all' }
  | { type: 'confirm-delete-photo' };

export default function App() {
  const skipSplash =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [config, setConfig] = useState<AppConfig>(() => loadAppConfig());
  const detectedSystemCode = resolveSystemLanguage();
  const effectiveLangCode = resolveEffectiveLanguageCode(config.lang);
  const activeLangMeta = findLanguageByCode(effectiveLangCode);

  const [dict, setDict] = useState<TranslationDict>(
    () => getLoadedDictionary(effectiveLangCode) ?? EN_DICT,
  );

  const [customPresets, setCustomPresets] = useState<CustomPreset[]>(() => loadCustomPresets());
  const [photos, setPhotos] = useState<PhotoRecord[]>([]);

  const [currentPhoto, setCurrentPhoto] = useState<PhotoRecord | null>(null);
  const [srcCanvas, setSrcCanvas] = useState<HTMLCanvasElement | null>(null);
  const fullBitmapRef = useRef<ImageBitmap | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [editState, setEditState] = useState<EditState>(() => createDefaultEdit());
  const editStateRef = useRef<EditState>(editState);
  editStateRef.current = editState;

  const [history, setHistory] = useState<HistoryStack>(() => createHistoryStack(createDefaultEdit()));
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, duration = 2400) => {
    setToastMsg(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, duration);
  }, []);

  // Lazy-load the selected language JSON (100% offline build-time bundle) & sync dir/lang
  useEffect(() => {
    let active = true;
    document.documentElement.lang = activeLangMeta.code;
    document.documentElement.dir = activeLangMeta.rtl ? 'rtl' : 'ltr';

    const cached = getLoadedDictionary(activeLangMeta.code);
    if (cached) {
      setDict(cached);
    } else {
      loadLocaleDictionary(activeLangMeta.code).then((loaded) => {
        if (active) setDict(loaded);
      });
    }
    return () => {
      active = false;
    };
  }, [activeLangMeta.code, activeLangMeta.rtl]);

  // Load local IndexedDB photos on startup
  useEffect(() => {
    let active = true;
    getAllPhotos().then((loaded) => {
      if (active) setPhotos(loaded);
    });
    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (fullBitmapRef.current) {
        fullBitmapRef.current.close?.();
        fullBitmapRef.current = null;
      }
    };
  }, []);

  const scheduleAutoSave = useCallback((photo: PhotoRecord | null, state: EditState) => {
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    if (!photo) return;
    saveTimerRef.current = window.setTimeout(() => {
      const updated: PhotoRecord = { ...photo, edit: state };
      void putPhoto(updated);
      setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }, 1200);
  }, []);

  const commitState = useCallback(
    (nextState: EditState) => {
      setHistory((prev) => pushHistoryStack(prev, nextState));
      scheduleAutoSave(currentPhoto, nextState);
    },
    [currentPhoto, scheduleAutoSave],
  );

  const handleUpdateEdit = useCallback(
    (updater: (prev: EditState) => EditState, commitNow = false) => {
      setEditState((prev) => {
        const next = updater(prev);
        editStateRef.current = next;
        if (commitNow) {
          setHistory((h) => pushHistoryStack(h, next));
          scheduleAutoSave(currentPhoto, next);
        }
        return next;
      });
    },
    [currentPhoto, scheduleAutoSave],
  );

  const handleCommitHistory = useCallback(() => {
    commitState(editStateRef.current);
  }, [commitState]);

  // Direct offline photo picker — zero sign-in or network gate
  const handleAddPhotoClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleSelectLanguage = useCallback(
    async (lang: WorldLanguage) => {
      const nextCfg: AppConfig = { ...config, lang: lang.code };
      setConfig(nextCfg);
      saveAppConfig(nextCfg);

      const loaded = await loadLocaleDictionary(lang.code);
      setDict(loaded);
      setActiveSheet(null);
      showToast(formatMessage(loaded.languageChanged, { name: lang.nativeName }));
    },
    [config, showToast],
  );

  const handleSelectSystemLanguage = useCallback(async () => {
    const nextCfg: AppConfig = { ...config, lang: SYSTEM_LANG_CODE };
    setConfig(nextCfg);
    saveAppConfig(nextCfg);

    const sysCode = resolveSystemLanguage();
    const sysMeta = findLanguageByCode(sysCode);
    const loaded = await loadLocaleDictionary(sysMeta.code);
    setDict(loaded);
    setActiveSheet(null);
    showToast(
      formatMessage(loaded.languageChanged, {
        name: `${loaded.languageSystemOption} (${sysMeta.nativeName})`,
      }),
    );
  }, [config, showToast]);

  const openEditor = useCallback(
    async (photo: PhotoRecord) => {
      try {
        const bm = await decodeBitmap(photo.blob);
        if (fullBitmapRef.current) {
          fullBitmapRef.current.close?.();
        }
        fullBitmapRef.current = bm;
        const downscaled = downsample(bm, 2048);
        const initial = mergeWithDefaultEdit(photo.edit);
        setCurrentPhoto(photo);
        setSrcCanvas(downscaled);
        setEditState(initial);
        editStateRef.current = initial;
        setHistory(createHistoryStack(initial));
      } catch {
        showToast(dict.toastPhotoOpenFailed);
      }
    },
    [dict.toastPhotoOpenFailed, showToast],
  );

  const handleAddFiles = useCallback(
    async (files: File[]) => {
      let addedCount = 0;
      const addedRecords: PhotoRecord[] = [];
      for (const file of files) {
        try {
          const bm = await decodeBitmap(file);
          const record: PhotoRecord = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: file.name,
            blob: file,
            edit: null,
            thumb: downsample(bm, 320).toDataURL('image/jpeg', 0.82),
            t: Date.now(),
          };
          bm.close?.();
          await putPhoto(record);
          addedRecords.push(record);
          addedCount++;
        } catch {
          showToast(formatMessage(dict.toastOpenFailed, { name: file.name }));
        }
      }
      if (addedRecords.length) {
        setPhotos((prev) => [...prev, ...addedRecords]);
      }
      if (addedCount) {
        showToast(
          formatMessage(dict.toastPhotosAdded, {
            count: formatLocalizedNumber(addedCount, effectiveLangCode, 0),
          }),
        );
      }
    },
    [dict.toastOpenFailed, dict.toastPhotosAdded, effectiveLangCode, showToast],
  );

  const closeEditor = useCallback(
    async (saveChanges: boolean) => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (saveChanges && currentPhoto && srcCanvas) {
        const state = editStateRef.current;
        const thumbCanvas = applyGeometry(srcCanvas, state, 320);
        applyEffects(thumbCanvas, state, false);
        const updated: PhotoRecord = {
          ...currentPhoto,
          edit: state,
          thumb: thumbCanvas.toDataURL('image/jpeg', 0.82),
          t: Date.now(),
        };
        await putPhoto(updated);
        setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      }
      if (fullBitmapRef.current) {
        fullBitmapRef.current.close?.();
        fullBitmapRef.current = null;
      }
      setSrcCanvas(null);
      setCurrentPhoto(null);
    },
    [currentPhoto, srcCanvas],
  );

  const handleUndoRedo = useCallback(
    (delta: number) => {
      const nextIndex = history.index + delta;
      if (nextIndex < 0 || nextIndex >= history.items.length) return;
      const restored = mergeWithDefaultEdit(JSON.parse(history.items[nextIndex]) as EditState);
      setHistory((prev) => ({ ...prev, index: nextIndex }));
      setEditState(restored);
      editStateRef.current = restored;
      scheduleAutoSave(currentPhoto, restored);
    },
    [history, currentPhoto, scheduleAutoSave],
  );

  const handleAutoAdjust = useCallback(
    (hist: Uint32Array | null) => {
      if (!hist) return;
      const next = computeAutoAdjust(editStateRef.current, hist);
      setEditState(next);
      editStateRef.current = next;
      commitState(next);
      showToast(dict.toastAutoApplied);
    },
    [commitState, dict.toastAutoApplied, showToast],
  );

  const handleAutoStraighten = useCallback(() => {
    if (!srcCanvas) return;
    const baseRotated = applyGeometry(
      srcCanvas,
      { ...createDefaultEdit(), rot: editStateRef.current.rot, flip: editStateRef.current.flip },
      480,
      true,
    );
    const angle = detectAutoStraightenAngle(baseRotated);
    const next = { ...editStateRef.current, ang: angle };
    setEditState(next);
    editStateRef.current = next;
    commitState(next);
    showToast(
      formatMessage(dict.toastStraightened, {
        angle: formatLocalizedAngle(angle, effectiveLangCode),
      }),
    );
  }, [srcCanvas, commitState, dict.toastStraightened, effectiveLangCode, showToast]);

  const handleApplyPreset = useCallback(
    (preset: TonePresetData) => {
      const next = applyPresetToState(editStateRef.current, preset);
      setEditState(next);
      editStateRef.current = next;
      commitState(next);
    },
    [commitState],
  );

  const handleSaveCustomPreset = useCallback(
    (name: string) => {
      const tone = extractTone(editStateRef.current);
      const entry: CustomPreset = [name, tone];
      const next: CustomPreset[] = [...customPresets, entry];
      setCustomPresets(next);
      saveCustomPresets(next);
      setActiveSheet(null);
      showToast(dict.toastPresetSaved);
    },
    [customPresets, dict.toastPresetSaved, showToast],
  );

  const handleDeleteCustomPreset = useCallback(
    (index: number) => {
      const next = customPresets.filter((_, i) => i !== index);
      setCustomPresets(next);
      saveCustomPresets(next);
    },
    [customPresets],
  );

  const handleToggleSnow = useCallback(() => {
    setConfig((prev) => {
      const next = { ...prev, snow: !prev.snow };
      saveAppConfig(next);
      return next;
    });
  }, []);

  const handleClearAllData = useCallback(async () => {
    await clearAllPhotos();
    clearAppLocalData();
    setPhotos([]);
    setCustomPresets([]);
    setActiveSheet(null);
    showToast(dict.toastDataCleared);
  }, [dict.toastDataCleared, showToast]);

  const handleDeleteCurrentPhoto = useCallback(async () => {
    if (!currentPhoto) return;
    const id = currentPhoto.id;
    await deletePhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setActiveSheet(null);
    await closeEditor(false);
    showToast(dict.toastPhotoDeleted);
  }, [currentPhoto, closeEditor, dict.toastPhotoDeleted, showToast]);

  const handleExport = useCallback(
    async (format: ExportFormat, quality: number, size: ExportSize, share: boolean) => {
      const nextCfg: AppConfig = { ...config, fmt: format, q: quality };
      setConfig(nextCfg);
      saveAppConfig(nextCfg);
      setActiveSheet(null);

      if (!fullBitmapRef.current || !currentPhoto) return;
      showToast(dict.toastPreparing);
      await new Promise((r) => window.setTimeout(r, 40));

      const state = editStateRef.current;
      const outCanvas = applyGeometry(fullBitmapRef.current, state, size === 'o' ? 4096 : +size);
      applyEffects(outCanvas, state, false);

      const mimeMap: Record<ExportFormat, string> = {
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
      };
      const mime = mimeMap[format];
      const blob = await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob(resolve, mime, quality / 100),
      );
      if (!blob) {
        showToast(dict.toastExportFailed);
        return;
      }

      const ext = format === 'jpeg' ? 'jpg' : format;
      const fileName = `${currentPhoto.name.replace(/\.[^.]+$/, '')}-fluttroom.${ext}`;

      if (share && typeof navigator.canShare === 'function') {
        const file = new File([blob], fileName, { type: mime });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: fileName });
            return;
          } catch (e) {
            if ((e as Error).name === 'AbortError') return;
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      showToast(formatMessage(dict.toastSavedFile, { name: fileName }));
    },
    [config, currentPhoto, dict.toastPreparing, dict.toastExportFailed, dict.toastSavedFile, showToast],
  );

  const sheetTitleMap: Record<NonNullable<ActiveSheet>['type'], string> = {
    settings: dict.settings,
    language: dict.languageTitle,
    more: dict.actionsTitle,
    export: dict.exportTitle,
    'save-preset': dict.savePresetTitle,
    'confirm-clear-all': dict.clearAllData,
    'confirm-delete-photo': dict.deletePhoto,
  };

  const settingsLanguageLabel =
    config.lang === SYSTEM_LANG_CODE
      ? `${dict.languageSystemOption} (${activeLangMeta.nativeName})`
      : `${activeLangMeta.nativeName} (${activeLangMeta.englishName})`;

  return (
    <>
      <SnowCanvas enabled={config.snow} />
      <SplashScreen skip={skipSplash} t={dict} />

      {!currentPhoto ? (
        <GalleryView
          photos={photos}
          t={dict}
          locale={effectiveLangCode}
          languageCode={activeLangMeta.code}
          fileInputRef={fileInputRef}
          onAddPhotoClick={handleAddPhotoClick}
          onAddFiles={handleAddFiles}
          onSelectPhoto={openEditor}
          onOpenSettings={() => setActiveSheet({ type: 'settings' })}
          onOpenLanguage={() => setActiveSheet({ type: 'language' })}
        />
      ) : (
        <EditorView
          t={dict}
          locale={effectiveLangCode}
          srcCanvas={srcCanvas}
          editState={editState}
          canUndo={history.index > 0}
          canRedo={history.index < history.items.length - 1}
          customPresets={customPresets}
          onBack={() => void closeEditor(true)}
          onUndo={() => handleUndoRedo(-1)}
          onRedo={() => handleUndoRedo(1)}
          onOpenShare={() => setActiveSheet({ type: 'export', highlightShare: true })}
          onOpenDownload={() => setActiveSheet({ type: 'export', highlightShare: false })}
          onOpenMore={() => setActiveSheet({ type: 'more' })}
          onUpdateEdit={handleUpdateEdit}
          onCommitHistory={handleCommitHistory}
          onAutoAdjust={handleAutoAdjust}
          onAutoStraighten={handleAutoStraighten}
          onApplyPreset={handleApplyPreset}
          onDeleteCustomPreset={handleDeleteCustomPreset}
          onRequestSavePreset={() => setActiveSheet({ type: 'save-preset' })}
          onNotify={showToast}
        />
      )}

      <BottomSheet
        open={activeSheet !== null}
        title={activeSheet ? sheetTitleMap[activeSheet.type] : ''}
        closeLabel={dict.close}
        onClose={() => setActiveSheet(null)}
      >
        {activeSheet?.type === 'settings' && (
          <SettingsSheet
            t={dict}
            snowEnabled={config.snow}
            languageLabel={settingsLanguageLabel}
            onToggleSnow={handleToggleSnow}
            onOpenLanguage={() => setActiveSheet({ type: 'language' })}
            onRequestClearAll={() => setActiveSheet({ type: 'confirm-clear-all' })}
          />
        )}
        {activeSheet?.type === 'language' && (
          <LanguageSheet
            selectedPref={config.lang}
            detectedSystemCode={detectedSystemCode}
            locale={effectiveLangCode}
            t={dict}
            onSelectSystem={() => void handleSelectSystemLanguage()}
            onSelectLanguage={(lang) => void handleSelectLanguage(lang)}
          />
        )}
        {activeSheet?.type === 'more' && (
          <MoreActionsSheet
            t={dict}
            onCopySettings={() => {
              saveCopiedTone(extractTone(editStateRef.current));
              setActiveSheet(null);
              showToast(dict.toastSettingsCopied);
            }}
            onPasteSettings={() => {
              setActiveSheet(null);
              const copied = loadCopiedTone();
              if (!copied) {
                showToast(dict.toastCopyFirst);
                return;
              }
              handleApplyPreset(copied);
            }}
            onResetAll={() => {
              setActiveSheet(null);
              const fresh = createDefaultEdit();
              setEditState(fresh);
              editStateRef.current = fresh;
              commitState(fresh);
            }}
            onRequestDeletePhoto={() => setActiveSheet({ type: 'confirm-delete-photo' })}
          />
        )}
        {activeSheet?.type === 'export' && (
          <ExportSheet
            t={dict}
            locale={effectiveLangCode}
            initialFormat={config.fmt}
            initialQuality={config.q}
            highlightShare={Boolean(activeSheet.highlightShare)}
            onExport={(f, q, sz, sh) => void handleExport(f, q, sz, sh)}
          />
        )}
        {activeSheet?.type === 'save-preset' && (
          <SavePresetSheet
            t={dict}
            onCancel={() => setActiveSheet(null)}
            onSave={handleSaveCustomPreset}
          />
        )}
        {activeSheet?.type === 'confirm-clear-all' && (
          <ConfirmSheet
            message={dict.clearAllConfirm}
            cancelLabel={dict.cancel}
            confirmLabel={dict.clearAllBtn}
            onCancel={() => setActiveSheet(null)}
            onConfirm={() => void handleClearAllData()}
          />
        )}
        {activeSheet?.type === 'confirm-delete-photo' && (
          <ConfirmSheet
            message={dict.deletePhotoConfirm}
            cancelLabel={dict.cancel}
            confirmLabel={dict.deleteBtn}
            onCancel={() => setActiveSheet(null)}
            onConfirm={() => void handleDeleteCurrentPhoto()}
          />
        )}
      </BottomSheet>

      <Toast message={toastMsg} />
    </>
  );
}
