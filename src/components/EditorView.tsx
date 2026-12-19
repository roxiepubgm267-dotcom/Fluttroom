import { useEffect, useRef, useState } from 'react';
import type { TranslationDict, TranslationKey } from '../lib/i18n';
import {
  applyEffects,
  applyGeometry,
  createMaskLayer,
  drawHistogram,
  extractBaseGeo,
} from '../lib/imageProcessing';
import { BOTTOM_TOOLS } from '../lib/presets';
import type {
  BottomToolId,
  CropRect,
  CropSubTabId,
  CustomPreset,
  EditState,
  EditSubTabId,
  HealStroke,
  MaskLayer,
  MaskType,
  RemoveMode,
  TonePresetData,
} from '../types/editor';
import {
  BackIcon,
  BottomToolIcon,
  CompareIcon,
  DownloadIcon,
  MoreIcon,
  RedoIcon,
  ShareIcon,
  UndoIcon,
} from './Icons';
import { StageOverlay } from './StageOverlay';
import { CropPanel } from './panels/CropPanel';
import { EditPanel } from './panels/EditPanel';
import { MaskPanel } from './panels/MaskPanel';
import { PresetsPanel } from './panels/PresetsPanel';
import { RemovePanel } from './panels/RemovePanel';

interface EditorViewProps {
  t: TranslationDict;
  locale: string;
  srcCanvas: HTMLCanvasElement | null;
  editState: EditState;
  canUndo: boolean;
  canRedo: boolean;
  customPresets: CustomPreset[];
  onBack: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenShare: () => void;
  onOpenDownload: () => void;
  onOpenMore: () => void;
  onUpdateEdit: (updater: (prev: EditState) => EditState, commitNow?: boolean) => void;
  onCommitHistory: () => void;
  onAutoAdjust: (hist: Uint32Array | null) => void;
  onAutoStraighten: () => void;
  onApplyPreset: (preset: TonePresetData) => void;
  onDeleteCustomPreset: (index: number) => void;
  onRequestSavePreset: () => void;
  onNotify: (msg: string) => void;
}

const MASK_TYPE_NAME_KEY: Record<MaskType, TranslationKey> = {
  brush: 'maskNameBrush',
  linear: 'maskNameLinear',
  radial: 'maskNameRadial',
  luminance: 'maskNameLuminance',
};

export function EditorView({
  t,
  locale,
  srcCanvas,
  editState,
  canUndo,
  canRedo,
  customPresets,
  onBack,
  onUndo,
  onRedo,
  onOpenShare,
  onOpenDownload,
  onOpenMore,
  onUpdateEdit,
  onCommitHistory,
  onAutoAdjust,
  onAutoStraighten,
  onApplyPreset,
  onDeleteCustomPreset,
  onRequestSavePreset,
  onNotify,
}: EditorViewProps) {
  const [activeTool, setActiveTool] = useState<BottomToolId>('edit');
  const [editSubTab, setEditSubTab] = useState<EditSubTabId>('light');
  const [cropSubTab, setCropSubTab] = useState<CropSubTabId>('aspect');
  const [comparing, setComparing] = useState(false);

  // Mask tool UI state
  const [selectedMaskId, setSelectedMaskId] = useState<string | null>(null);
  const [showMaskOverlay, setShowMaskOverlay] = useState(true);
  const [maskBrushSize, setMaskBrushSize] = useState(28);

  // Remove tool UI state (Boyut default 25)
  const [removeMode, setRemoveMode] = useState<RemoveMode>('heal');
  const [removeSize, setRemoveSize] = useState(25);
  const [cloneSource, setCloneSource] = useState<[number, number] | null>(null);
  const [pickingCloneSource, setPickingCloneSource] = useState(false);

  // Exact fitted frame dimensions so StageOverlay matches canvas 1:1
  const [stageBox, setStageBox] = useState({ w: 0, h: 0 });
  const [canvasDim, setCanvasDim] = useState({ w: 1, h: 1 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const histCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastHistRef = useRef<Uint32Array | null>(null);

  const selectedMask =
    editState.masks.find((m) => m.id === selectedMaskId) ?? editState.masks[0] ?? null;

  // Keep selectedMaskId synced if masks list changes (e.g. undo/redo or delete)
  useEffect(() => {
    if (selectedMaskId && !editState.masks.some((m) => m.id === selectedMaskId)) {
      setSelectedMaskId(editState.masks[0]?.id ?? null);
    }
  }, [editState.masks, selectedMaskId]);

  // Measure available stage area for 1:1 overlay sizing
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setStageBox({
        w: Math.max(40, rect.width - 24),
        h: Math.max(40, rect.height - 12),
      });
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const isCropAspectView = activeTool === 'crop' && cropSubTab === 'aspect' && !comparing;
  const activeOverlayMaskId =
    !comparing && activeTool === 'mask' && showMaskOverlay && selectedMask ? selectedMask.id : null;

  useEffect(() => {
    if (!srcCanvas) return;
    let rafId = 0;

    const renderFrame = () => {
      const stageCanvas = stageCanvasRef.current;
      if (!stageCanvas || !srcCanvas) return;
      const activeState = comparing ? extractBaseGeo(editState) : editState;
      const maxDim = Math.min(
        1600,
        Math.ceil(
          Math.max(window.innerWidth, window.innerHeight) *
            Math.min(window.devicePixelRatio || 1, 2),
        ),
      );

      // In Crop -> En Boy mode, show uncropped rotated frame under the draggable crop box
      const rendered = applyGeometry(srcCanvas, activeState, maxDim, isCropAspectView);
      const hist = applyEffects(rendered, activeState, true, activeOverlayMaskId);
      lastHistRef.current = hist;

      stageCanvas.width = rendered.width;
      stageCanvas.height = rendered.height;
      setCanvasDim((prev) =>
        prev.w === rendered.width && prev.h === rendered.height
          ? prev
          : { w: rendered.width, h: rendered.height },
      );

      const ctx = stageCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, rendered.width, rendered.height);
        ctx.drawImage(rendered, 0, 0);
      }
      if (histCanvasRef.current) {
        drawHistogram(histCanvasRef.current, hist);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [srcCanvas, editState, comparing, isCropAspectView, activeOverlayMaskId]);

  // Compute exact rendered CSS size for the frame wrapper
  const expandHeadroom = isCropAspectView && editState.expand ? 0.78 : 1;
  const availW = stageBox.w * expandHeadroom;
  const availH = stageBox.h * expandHeadroom;
  const scale =
    availW > 0 && availH > 0
      ? Math.min(availW / Math.max(1, canvasDim.w), availH / Math.max(1, canvasDim.h))
      : 1;
  const frameStyle =
    stageBox.w > 0 && stageBox.h > 0
      ? {
          width: `${Math.max(1, Math.round(canvasDim.w * scale))}px`,
          height: `${Math.max(1, Math.round(canvasDim.h * scale))}px`,
        }
      : undefined;

  const handleBottomToolClick = (tool: BottomToolId) => {
    if (tool === 'auto') {
      onAutoAdjust(lastHistRef.current);
      setActiveTool('edit');
      setEditSubTab('light');
      return;
    }
    setActiveTool(tool);
  };

  const handleUpdateCrop = (crop: CropRect, commit = false) => {
    onUpdateEdit((prev) => ({ ...prev, crop }), commit);
  };

  const handleUpdateBlurCenter = (x: number, y: number, commit = false) => {
    onUpdateEdit((prev) => ({ ...prev, blurX: x, blurY: y }), commit);
  };

  const handleAddMask = (type: MaskType) => {
    const count = editState.masks.filter((m) => m.type === type).length + 1;
    const baseName = t[MASK_TYPE_NAME_KEY[type]];
    const layer = createMaskLayer(type, `${baseName} ${count}`);
    onUpdateEdit((prev) => ({ ...prev, masks: [...prev.masks, layer] }), true);
    setSelectedMaskId(layer.id);
    setShowMaskOverlay(true);
    onNotify(t.toastMaskAdded.replace('{name}', layer.name));
  };

  const handleDeleteMask = (id: string) => {
    onUpdateEdit(
      (prev) => ({ ...prev, masks: prev.masks.filter((m) => m.id !== id) }),
      true,
    );
  };

  const handleUpdateMask = (
    maskId: string,
    updater: (m: MaskLayer) => MaskLayer,
    commit = false,
  ) => {
    onUpdateEdit(
      (prev) => ({
        ...prev,
        masks: prev.masks.map((m) => (m.id === maskId ? updater(m) : m)),
      }),
      commit,
    );
  };

  const handleAddHealStroke = (
    stroke: HealStroke,
    replaceLast = false,
    commit = false,
  ) => {
    onUpdateEdit((prev) => {
      const next = replaceLast && prev.healStrokes.length > 0
        ? [...prev.healStrokes.slice(0, -1), stroke]
        : [...prev.healStrokes, stroke];
      return { ...prev, healStrokes: next };
    }, commit);
  };

  const handlePickCloneSource = (pt: [number, number]) => {
    setCloneSource(pt);
    setPickingCloneSource(false);
    onNotify(t.toastCloneSourceSet);
  };

  return (
    <main
      className="kar-view"
      data-testid="editor-view"
      data-tool={activeTool}
      data-subtab={activeTool === 'edit' ? editSubTab : activeTool === 'crop' ? cropSubTab : ''}
      data-comparing={comparing ? 'true' : 'false'}
    >
      {/* Top Bar: Back, Undo/Redo, Compare, Share, Download, More */}
      <div className="kar-top" data-testid="editor-topbar">
        <button type="button" aria-label={t.backToGallery} onClick={onBack}>
          <BackIcon />
        </button>
        <button type="button" aria-label={t.undo} disabled={!canUndo} onClick={onUndo}>
          <UndoIcon />
        </button>
        <button type="button" aria-label={t.redo} disabled={!canRedo} onClick={onRedo}>
          <RedoIcon />
        </button>
        <span className="kar-sp" />
        <button
          type="button"
          className={`kar-top-cmp${comparing ? ' on' : ''}`}
          aria-label={t.beforeAria}
          onPointerDown={(e) => {
            e.preventDefault();
            setComparing(true);
          }}
          onPointerUp={() => setComparing(false)}
          onPointerLeave={() => setComparing(false)}
          onPointerCancel={() => setComparing(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <CompareIcon />
          <span>{t.before}</span>
        </button>
        <button type="button" aria-label={t.shareBtn} onClick={onOpenShare}>
          <ShareIcon />
        </button>
        <button type="button" className="pri" aria-label={t.downloadBtn} onClick={onOpenDownload}>
          <DownloadIcon />
        </button>
        <button type="button" aria-label={t.moreActions} onClick={onOpenMore}>
          <MoreIcon />
        </button>
      </div>

      {/* Stage Canvas + 1:1 Interactive Overlay + RGB Histogram */}
      <div ref={stageRef} className="kar-stage">
        <div
          className={`kar-stage-frame${isCropAspectView && editState.expand ? ' expand-mode' : ''}`}
          style={frameStyle}
        >
          <canvas ref={stageCanvasRef} className="kar-cv" data-testid="editor-canvas" />
          {!comparing && (
            <StageOverlay
              activeTool={activeTool}
              editSubTab={editSubTab}
              cropSubTab={cropSubTab}
              state={editState}
              canvasWidth={canvasDim.w}
              canvasHeight={canvasDim.h}
              selectedMask={selectedMask}
              maskBrushSize={maskBrushSize}
              removeMode={removeMode}
              removeSize={removeSize}
              cloneSource={cloneSource}
              pickingCloneSource={pickingCloneSource}
              onUpdateCrop={handleUpdateCrop}
              onUpdateBlurCenter={handleUpdateBlurCenter}
              onUpdateMask={handleUpdateMask}
              onPickCloneSource={handlePickCloneSource}
              onAddHealStroke={handleAddHealStroke}
            />
          )}
        </div>

        <canvas
          ref={histCanvasRef}
          className="kar-hist"
          width={120}
          height={44}
          data-testid="histogram-canvas"
          aria-hidden="true"
        />
      </div>

      {/* Active Tool Control Panel */}
      <section className="kar-panel" data-testid="editor-panel">
        {activeTool === 'edit' && (
          <EditPanel
            t={t}
            locale={locale}
            srcCanvas={srcCanvas}
            state={editState}
            subTab={editSubTab}
            onSelectSubTab={setEditSubTab}
            onUpdateEdit={onUpdateEdit}
            onCommit={onCommitHistory}
          />
        )}

        {activeTool === 'presets' && (
          <PresetsPanel
            t={t}
            srcCanvas={srcCanvas}
            customPresets={customPresets}
            onApplyPreset={onApplyPreset}
            onDeleteCustomPreset={onDeleteCustomPreset}
            onRequestSavePreset={onRequestSavePreset}
          />
        )}

        {activeTool === 'crop' && (
          <CropPanel
            t={t}
            locale={locale}
            imgWidth={canvasDim.w}
            imgHeight={canvasDim.h}
            state={editState}
            subTab={cropSubTab}
            onSelectSubTab={setCropSubTab}
            onUpdateEdit={onUpdateEdit}
            onAutoStraighten={onAutoStraighten}
            onCommit={onCommitHistory}
          />
        )}

        {activeTool === 'mask' && (
          <MaskPanel
            t={t}
            locale={locale}
            masks={editState.masks}
            selectedMaskId={selectedMask?.id ?? null}
            showOverlay={showMaskOverlay}
            brushSize={maskBrushSize}
            onSelectMask={setSelectedMaskId}
            onAddMask={handleAddMask}
            onDeleteMask={handleDeleteMask}
            onToggleOverlay={() => setShowMaskOverlay((v) => !v)}
            onChangeBrushSize={setMaskBrushSize}
            onUpdateMask={handleUpdateMask}
            onCommit={onCommitHistory}
          />
        )}

        {activeTool === 'remove' && (
          <RemovePanel
            t={t}
            locale={locale}
            mode={removeMode}
            size={removeSize}
            strokeCount={editState.healStrokes.length}
            hasCloneSource={cloneSource !== null}
            pickingCloneSource={pickingCloneSource}
            onChangeMode={(m) => {
              setRemoveMode(m);
              if (m === 'clone' && !cloneSource) {
                setPickingCloneSource(true);
              } else {
                setPickingCloneSource(false);
              }
            }}
            onChangeSize={setRemoveSize}
            onTogglePickSource={() => setPickingCloneSource((v) => !v)}
            onClearStrokes={() =>
              onUpdateEdit((prev) => ({ ...prev, healStrokes: [] }), true)
            }
          />
        )}
      </section>

      {/* Bottom 6-Tool Lightroom-Style Toolbar */}
      <nav className="kar-bottom-bar" aria-label={t.actionsTitle} data-testid="bottom-toolbar">
        {BOTTOM_TOOLS.map((toolId) => {
          const label = t[`tool_${toolId}` as TranslationKey];
          const isActive = toolId === activeTool;
          return (
            <button
              key={toolId}
              type="button"
              className={isActive ? 'on' : undefined}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleBottomToolClick(toolId)}
            >
              <BottomToolIcon id={toolId} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </main>
  );
}
