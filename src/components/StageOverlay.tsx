import { useRef, useState } from 'react';
import { clamp, parseAspectRatio } from '../lib/imageProcessing';
import type {
  BottomToolId,
  CropRect,
  CropSubTabId,
  EditState,
  EditSubTabId,
  HealStroke,
  MaskLayer,
  RemoveMode,
} from '../types/editor';

interface StageOverlayProps {
  activeTool: BottomToolId;
  editSubTab: EditSubTabId;
  cropSubTab: CropSubTabId;
  state: EditState;
  canvasWidth: number;
  canvasHeight: number;
  selectedMask: MaskLayer | null;
  maskBrushSize: number;
  removeMode: RemoveMode;
  removeSize: number;
  cloneSource: [number, number] | null;
  pickingCloneSource: boolean;
  onUpdateCrop: (crop: CropRect, commit?: boolean) => void;
  onUpdateBlurCenter: (x: number, y: number, commit?: boolean) => void;
  onUpdateMask: (maskId: string, updater: (m: MaskLayer) => MaskLayer, commit?: boolean) => void;
  onPickCloneSource: (pt: [number, number]) => void;
  onAddHealStroke: (stroke: HealStroke, replaceLast?: boolean, commit?: boolean) => void;
}

type CropHandle = 'tl' | 'tr' | 'bl' | 'br' | 't' | 'b' | 'l' | 'r' | 'move';

export function StageOverlay({
  activeTool,
  editSubTab,
  cropSubTab,
  state,
  canvasWidth,
  canvasHeight,
  selectedMask,
  maskBrushSize,
  removeMode,
  removeSize,
  cloneSource,
  pickingCloneSource,
  onUpdateCrop,
  onUpdateBlurCenter,
  onUpdateMask,
  onPickCloneSource,
  onAddHealStroke,
}: StageOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    kind: string;
    handle?: CropHandle;
    startX: number;
    startY: number;
    startCrop?: CropRect;
    strokeId?: string;
    points?: [number, number][];
    strokeStarted?: boolean;
  } | null>(null);
  const [cursorPt, setCursorPt] = useState<[number, number] | null>(null);

  const showCrop = activeTool === 'crop' && cropSubTab === 'aspect';
  const showBlur = activeTool === 'edit' && editSubTab === 'blur' && state.blurAmt > 0;
  const showMaskInteractive = activeTool === 'mask' && selectedMask !== null;
  const showRemove = activeTool === 'remove';

  if (!showCrop && !showBlur && !showMaskInteractive && !showRemove) {
    return null;
  }

  const getNormPos = (clientX: number, clientY: number): [number, number] => {
    const el = overlayRef.current;
    if (!el) return [0.5, 0.5];
    const rect = el.getBoundingClientRect();
    const nx = (clientX - rect.left) / Math.max(1, rect.width);
    const ny = (clientY - rect.top) / Math.max(1, rect.height);
    return [nx, ny];
  };

  // For Crop view, the stage shows the uncropped rotated image; crop rect maps directly onto it.
  // When expand is ON, allow dragging outside [0..1] up to [-0.25..1.25].
  const cropMin = state.expand ? -0.25 : 0;
  const cropMax = state.expand ? 1.25 : 1;

  const startCropDrag = (handle: CropHandle, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const [nx, ny] = getNormPos(e.clientX, e.clientY);
    dragRef.current = {
      kind: 'crop',
      handle,
      startX: nx,
      startY: ny,
      startCrop: { ...state.crop },
    };
  };

  const applyCropDrag = (nx: number, ny: number, commit: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.kind !== 'crop' || !drag.startCrop || !drag.handle) return;
    const dx = nx - drag.startX;
    const dy = ny - drag.startY;
    const c = drag.startCrop;
    const minSize = 0.12;
    let { x, y, w, h } = c;

    if (drag.handle === 'move') {
      x = clamp(c.x + dx, cropMin, cropMax - c.w);
      y = clamp(c.y + dy, cropMin, cropMax - c.h);
    } else {
      let left = c.x;
      let right = c.x + c.w;
      let top = c.y;
      let bottom = c.y + c.h;

      if (drag.handle.includes('l')) left = clamp(c.x + dx, cropMin, right - minSize);
      if (drag.handle.includes('r')) right = clamp(c.x + c.w + dx, left + minSize, cropMax);
      if (drag.handle.includes('t')) top = clamp(c.y + dy, cropMin, bottom - minSize);
      if (drag.handle.includes('b')) bottom = clamp(c.y + c.h + dy, top + minSize, cropMax);

      x = left;
      y = top;
      w = right - left;
      h = bottom - top;

      // Enforce locked aspect ratio when aspLock is ON
      const lockedRatio =
        state.aspLock && state.asp !== 'free'
          ? (parseAspectRatio(state.asp) ?? canvasWidth / Math.max(1, canvasHeight))
          : null;
      if (lockedRatio) {
        const imgAspect = canvasWidth / Math.max(1, canvasHeight);
        // Normalized w/h ratio equals lockedRatio / imgAspect
        const normRatio = lockedRatio / imgAspect;
        if (drag.handle === 'l' || drag.handle === 'r') {
          h = clamp(w / normRatio, minSize, cropMax - cropMin);
          y = clamp(c.y + (c.h - h) / 2, cropMin, cropMax - h);
        } else {
          const desiredH = w / normRatio;
          if (y + desiredH <= cropMax) {
            h = Math.max(minSize, desiredH);
          } else {
            h = Math.max(minSize, cropMax - y);
            w = Math.max(minSize, h * normRatio);
          }
        }
      }
    }

    onUpdateCrop({ x, y, w, h }, commit);
  };

  const handleSurfacePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const [nx, ny] = getNormPos(e.clientX, e.clientY);
    const cx = clamp(nx, 0, 1);
    const cy = clamp(ny, 0, 1);
    setCursorPt([cx, cy]);

    if (showBlur) {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = { kind: 'blur', startX: cx, startY: cy };
      onUpdateBlurCenter(Math.round(cx * 100), Math.round(cy * 100), false);
      return;
    }

    if (showMaskInteractive && selectedMask) {
      if (selectedMask.type === 'brush') {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const pts: [number, number][] = [[cx, cy]];
        dragRef.current = { kind: 'mask-brush', startX: cx, startY: cy, points: pts };
        onUpdateMask(
          selectedMask.id,
          (m) => ({
            ...m,
            strokes: [
              ...m.strokes,
              { points: pts, size: maskBrushSize, op: m.mode },
            ],
          }),
          false,
        );
      } else if (selectedMask.type === 'radial') {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { kind: 'mask-radial-center', startX: cx, startY: cy };
        onUpdateMask(selectedMask.id, (m) => ({ ...m, cx, cy }), false);
      } else if (selectedMask.type === 'linear') {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { kind: 'mask-linear-draw', startX: cx, startY: cy };
        onUpdateMask(
          selectedMask.id,
          (m) => ({ ...m, x1: cx, y1: cy, x2: cx, y2: clamp(cy + 0.2, 0, 1) }),
          false,
        );
      }
      return;
    }

    if (showRemove) {
      e.preventDefault();
      if (removeMode === 'clone' && pickingCloneSource) {
        onPickCloneSource([cx, cy]);
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      const id = `hs_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      const pts: [number, number][] = [[cx, cy]];
      dragRef.current = {
        kind: 'remove',
        startX: cx,
        startY: cy,
        strokeId: id,
        points: pts,
        strokeStarted: true,
      };
      onAddHealStroke(
        {
          id,
          mode: removeMode,
          size: removeSize,
          points: pts,
          source: removeMode === 'clone' ? cloneSource ?? undefined : undefined,
        },
        false,
        false,
      );
    }
  };

  const handleSurfacePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const [nx, ny] = getNormPos(e.clientX, e.clientY);
    const cx = clamp(nx, 0, 1);
    const cy = clamp(ny, 0, 1);
    setCursorPt([cx, cy]);

    const drag = dragRef.current;
    if (!drag) return;

    if (drag.kind === 'crop') {
      applyCropDrag(nx, ny, false);
    } else if (drag.kind === 'blur') {
      onUpdateBlurCenter(Math.round(cx * 100), Math.round(cy * 100), false);
    } else if (drag.kind === 'mask-brush' && selectedMask && drag.points) {
      const last = drag.points[drag.points.length - 1];
      if (Math.hypot(cx - last[0], cy - last[1]) > 0.008) {
        drag.points.push([cx, cy]);
        const nextPts = [...drag.points];
        onUpdateMask(
          selectedMask.id,
          (m) => {
            const copy = [...m.strokes];
            if (copy.length) {
              copy[copy.length - 1] = { ...copy[copy.length - 1], points: nextPts };
            }
            return { ...m, strokes: copy };
          },
          false,
        );
      }
    } else if (drag.kind === 'mask-radial-center' && selectedMask) {
      onUpdateMask(selectedMask.id, (m) => ({ ...m, cx, cy }), false);
    } else if (drag.kind === 'mask-radial-radius' && selectedMask) {
      onUpdateMask(
        selectedMask.id,
        (m) => ({
          ...m,
          rx: clamp(Math.abs(cx - m.cx), 0.05, 0.8),
          ry: clamp(Math.abs(cy - m.cy), 0.05, 0.8),
        }),
        false,
      );
    } else if (drag.kind === 'mask-linear-draw' && selectedMask) {
      onUpdateMask(selectedMask.id, (m) => ({ ...m, x2: cx, y2: cy }), false);
    } else if (drag.kind === 'mask-linear-p1' && selectedMask) {
      onUpdateMask(selectedMask.id, (m) => ({ ...m, x1: cx, y1: cy }), false);
    } else if (drag.kind === 'mask-linear-p2' && selectedMask) {
      onUpdateMask(selectedMask.id, (m) => ({ ...m, x2: cx, y2: cy }), false);
    } else if (drag.kind === 'remove' && drag.strokeId && drag.points) {
      const last = drag.points[drag.points.length - 1];
      if (Math.hypot(cx - last[0], cy - last[1]) > 0.008) {
        drag.points.push([cx, cy]);
        onAddHealStroke(
          {
            id: drag.strokeId,
            mode: removeMode,
            size: removeSize,
            points: [...drag.points],
            source: removeMode === 'clone' ? cloneSource ?? undefined : undefined,
          },
          true,
          false,
        );
      }
    }
  };

  const handleSurfacePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const [nx, ny] = getNormPos(e.clientX, e.clientY);
    const cx = clamp(nx, 0, 1);
    const cy = clamp(ny, 0, 1);

    if (drag.kind === 'crop') {
      applyCropDrag(nx, ny, true);
    } else if (drag.kind === 'blur') {
      onUpdateBlurCenter(Math.round(cx * 100), Math.round(cy * 100), true);
    } else if (drag.kind.startsWith('mask-') && selectedMask) {
      onUpdateMask(selectedMask.id, (m) => m, true);
    } else if (drag.kind === 'remove' && drag.strokeId && drag.points) {
      onAddHealStroke(
        {
          id: drag.strokeId,
          mode: removeMode,
          size: removeSize,
          points: [...drag.points],
          source: removeMode === 'clone' ? cloneSource ?? undefined : undefined,
        },
        true,
        true,
      );
    }
    dragRef.current = null;
  };

  const startMaskHandleDrag = (kind: string, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const [nx, ny] = getNormPos(e.clientX, e.clientY);
    dragRef.current = { kind, startX: nx, startY: ny };
  };

  return (
    <div
      ref={overlayRef}
      className="kar-stage-overlay"
      data-testid="stage-overlay"
      onPointerDown={handleSurfacePointerDown}
      onPointerMove={handleSurfacePointerMove}
      onPointerUp={handleSurfacePointerUp}
      onPointerCancel={handleSurfacePointerUp}
      onPointerLeave={() => setCursorPt(null)}
    >
      {/* Draggable Crop Box Overlay */}
      {showCrop && (
        <div
          className="kar-crop-box"
          data-testid="crop-box"
          style={{
            left: `${state.crop.x * 100}%`,
            top: `${state.crop.y * 100}%`,
            width: `${state.crop.w * 100}%`,
            height: `${state.crop.h * 100}%`,
          }}
          onPointerDown={(e) => startCropDrag('move', e)}
          onPointerMove={handleSurfacePointerMove}
          onPointerUp={handleSurfacePointerUp}
        >
          <div className="kar-crop-grid" />
          {(['tl', 'tr', 'bl', 'br', 't', 'b', 'l', 'r'] as CropHandle[]).map((h) => (
            <button
              key={h}
              type="button"
              aria-label={`crop-${h}`}
              className={`kar-crop-handle kar-ch-${h}`}
              onPointerDown={(e) => startCropDrag(h, e)}
              onPointerMove={handleSurfacePointerMove}
              onPointerUp={handleSurfacePointerUp}
            />
          ))}
        </div>
      )}

      {/* Lens Blur Focus Indicator */}
      {showBlur && (
        <div
          className={`kar-blur-indicator ${state.blurMode}`}
          style={{
            left: `${state.blurX}%`,
            top: `${state.blurY}%`,
            width: state.blurMode === 'linear' ? '100%' : `${state.blurSize * 2}%`,
            height: `${state.blurSize * 2}%`,
          }}
        >
          <span className="kar-pin-dot" />
        </div>
      )}

      {/* Masking Interactive Pins */}
      {showMaskInteractive && selectedMask?.type === 'linear' && (
        <>
          <svg className="kar-overlay-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line
              x1={selectedMask.x1 * 100}
              y1={selectedMask.y1 * 100}
              x2={selectedMask.x2 * 100}
              y2={selectedMask.y2 * 100}
              stroke="#d8c18f"
              strokeWidth="0.6"
              strokeDasharray="2 1.5"
            />
          </svg>
          <button
            type="button"
            aria-label="linear-start"
            className="kar-mask-pin"
            style={{ left: `${selectedMask.x1 * 100}%`, top: `${selectedMask.y1 * 100}%` }}
            onPointerDown={(e) => startMaskHandleDrag('mask-linear-p1', e)}
            onPointerMove={handleSurfacePointerMove}
            onPointerUp={handleSurfacePointerUp}
          />
          <button
            type="button"
            aria-label="linear-end"
            className="kar-mask-pin secondary"
            style={{ left: `${selectedMask.x2 * 100}%`, top: `${selectedMask.y2 * 100}%` }}
            onPointerDown={(e) => startMaskHandleDrag('mask-linear-p2', e)}
            onPointerMove={handleSurfacePointerMove}
            onPointerUp={handleSurfacePointerUp}
          />
        </>
      )}

      {showMaskInteractive && selectedMask?.type === 'radial' && (
        <>
          <div
            className="kar-radial-ring"
            style={{
              left: `${(selectedMask.cx - selectedMask.rx) * 100}%`,
              top: `${(selectedMask.cy - selectedMask.ry) * 100}%`,
              width: `${selectedMask.rx * 200}%`,
              height: `${selectedMask.ry * 200}%`,
            }}
          />
          <button
            type="button"
            aria-label="radial-center"
            className="kar-mask-pin"
            style={{ left: `${selectedMask.cx * 100}%`, top: `${selectedMask.cy * 100}%` }}
            onPointerDown={(e) => startMaskHandleDrag('mask-radial-center', e)}
            onPointerMove={handleSurfacePointerMove}
            onPointerUp={handleSurfacePointerUp}
          />
          <button
            type="button"
            aria-label="radial-radius"
            className="kar-mask-pin secondary"
            style={{
              left: `${clamp(selectedMask.cx + selectedMask.rx, 0.04, 0.96) * 100}%`,
              top: `${selectedMask.cy * 100}%`,
            }}
            onPointerDown={(e) => startMaskHandleDrag('mask-radial-radius', e)}
            onPointerMove={handleSurfacePointerMove}
            onPointerUp={handleSurfacePointerUp}
          />
        </>
      )}

      {/* Clone Source Crosshair */}
      {showRemove && removeMode === 'clone' && cloneSource && (
        <div
          className="kar-clone-source"
          style={{ left: `${cloneSource[0] * 100}%`, top: `${cloneSource[1] * 100}%` }}
          aria-hidden="true"
        />
      )}

      {/* Brush Size Preview Ring */}
      {cursorPt &&
        ((showRemove && !pickingCloneSource) ||
          (showMaskInteractive && selectedMask?.type === 'brush')) && (
          <div
            className="kar-brush-cursor"
            style={{
              left: `${cursorPt[0] * 100}%`,
              top: `${cursorPt[1] * 100}%`,
              width: `${((showRemove ? removeSize : maskBrushSize) / 100) * 28}%`,
            }}
            aria-hidden="true"
          />
        )}
    </div>
  );
}
