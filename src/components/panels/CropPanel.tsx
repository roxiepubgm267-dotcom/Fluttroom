import { useState } from 'react';
import { formatLocalizedAngle, formatLocalizedPercent } from '../../lib/format';
import type { TranslationDict } from '../../lib/i18n';
import { computeCropForAspect, createDefaultCrop } from '../../lib/imageProcessing';
import type { AspectRatioKey, CropSubTabId, EditState } from '../../types/editor';
import { SliderRow } from '../SliderRow';

interface CropPanelProps {
  t: TranslationDict;
  locale: string;
  imgWidth: number;
  imgHeight: number;
  state: EditState;
  subTab: CropSubTabId;
  onSelectSubTab: (tab: CropSubTabId) => void;
  onUpdateEdit: (updater: (prev: EditState) => EditState, commitNow?: boolean) => void;
  onAutoStraighten: () => void;
  onCommit: () => void;
}

type AspectGroup = 'ratios' | 'instagram' | 'tiktok';

const RATIO_PRESETS: Array<[AspectRatioKey, string]> = [
  ['1:1', '1:1'],
  ['4:5', '4:5'],
  ['5:4', '5:4'],
  ['3:2', '3:2'],
  ['2:3', '2:3'],
  ['16:9', '16:9'],
  ['9:16', '9:16'],
];

const INSTAGRAM_PRESETS: Array<[AspectRatioKey, string]> = [
  ['4:5', 'IG 4:5'],
  ['1:1', 'IG 1:1'],
  ['9:16', 'IG 9:16'],
];

const TIKTOK_PRESETS: Array<[AspectRatioKey, string]> = [['9:16', 'TikTok 9:16']];

export function CropPanel({
  t,
  locale,
  imgWidth,
  imgHeight,
  state,
  subTab,
  onSelectSubTab,
  onUpdateEdit,
  onAutoStraighten,
  onCommit,
}: CropPanelProps) {
  const [group, setGroup] = useState<AspectGroup>('ratios');

  const selectAspect = (asp: AspectRatioKey) => {
    const nextCrop =
      asp === 'o' || asp === 'free'
        ? createDefaultCrop()
        : computeCropForAspect(imgWidth, imgHeight, asp);
    onUpdateEdit(
      (prev) => ({
        ...prev,
        asp,
        aspLock: asp === 'free' ? false : true,
        crop: nextCrop,
      }),
      true,
    );
  };

  const resetCropAndGeometry = () => {
    onUpdateEdit(
      (prev) => ({
        ...prev,
        rot: 0,
        flip: 0,
        ang: 0,
        asp: 'o',
        aspLock: true,
        zoom: 1,
        crop: createDefaultCrop(),
        expand: false,
        perspV: 0,
        perspH: 0,
        geoDist: 0,
        geoScale: 100,
        offsetX: 0,
        offsetY: 0,
      }),
      true,
    );
  };

  const groupPresets =
    group === 'instagram'
      ? INSTAGRAM_PRESETS
      : group === 'tiktok'
        ? TIKTOK_PRESETS
        : RATIO_PRESETS;

  return (
    <div>
      {/* Two sub-tabs: En Boy | Geometri */}
      <div className="kar-seg" role="tablist" aria-label={t.tool_crop}>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'aspect'}
          className={subTab === 'aspect' ? 'on' : undefined}
          onClick={() => onSelectSubTab('aspect')}
        >
          {t.cropTabAspect}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'geometry'}
          className={subTab === 'geometry' ? 'on' : undefined}
          onClick={() => onSelectSubTab('geometry')}
        >
          {t.cropTabGeometry}
        </button>
      </div>

      {subTab === 'aspect' ? (
        <div>
          {/* Aspect categories: Orijinal, Özgün (free), Oranlar, Instagram, TikTok */}
          <div className="kar-chips" role="group" aria-label={t.cropTabAspect}>
            <button
              type="button"
              className={`kar-chip${state.asp === 'o' ? ' on' : ''}`}
              aria-pressed={state.asp === 'o'}
              onClick={() => selectAspect('o')}
            >
              {t.aspectOriginal}
            </button>
            <button
              type="button"
              className={`kar-chip${state.asp === 'free' ? ' on' : ''}`}
              aria-pressed={state.asp === 'free'}
              onClick={() => selectAspect('free')}
            >
              {t.aspectFree}
            </button>
            <button
              type="button"
              className={`kar-chip${group === 'ratios' && state.asp !== 'o' && state.asp !== 'free' ? ' on' : ''}`}
              onClick={() => setGroup('ratios')}
            >
              {t.aspectRatios}
            </button>
            <button
              type="button"
              className={`kar-chip${group === 'instagram' ? ' on' : ''}`}
              onClick={() => {
                setGroup('instagram');
                selectAspect('4:5');
              }}
            >
              {t.aspectInstagram}
            </button>
            <button
              type="button"
              className={`kar-chip${group === 'tiktok' ? ' on' : ''}`}
              onClick={() => {
                setGroup('tiktok');
                selectAspect('9:16');
              }}
            >
              {t.aspectTikTok}
            </button>
          </div>

          <div className="kar-chips">
            {groupPresets.map(([key, label]) => (
              <button
                key={`${group}-${key}`}
                type="button"
                className={`kar-chip sm${state.asp === key ? ' on' : ''}`}
                aria-pressed={state.asp === key}
                onClick={() => selectAspect(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {state.expand && (
            <p className="kar-note" data-testid="expand-honest-note">
              {t.expandHonestNote}
            </p>
          )}

          {/* Angle dial with tick marks and 0,00° Intl display */}
          <div className="kar-dial-wrap">
            <div className="kar-dial-ticks" aria-hidden="true">
              {Array.from({ length: 21 }, (_, idx) => (
                <span key={idx} className={idx === 10 ? 'center' : idx % 5 === 0 ? 'major' : ''} />
              ))}
            </div>
            <SliderRow
              label={t.angleLabel}
              value={state.ang}
              min={-45}
              max={45}
              step={0.05}
              defaultValue={0}
              locale={locale}
              displayValue={formatLocalizedAngle(state.ang, locale)}
              resetTitle={t.resetTooltip}
              onChange={(ang) => onUpdateEdit((prev) => ({ ...prev, ang }), false)}
              onCommit={onCommit}
            />
          </div>

          {/* Action buttons: Aspect lock, Rotate 90°, Flip, Auto-straighten, Expand toggle */}
          <div className="kar-chips">
            <button
              type="button"
              className={`kar-chip${state.aspLock ? ' on' : ''}`}
              aria-pressed={state.aspLock}
              onClick={() => onUpdateEdit((prev) => ({ ...prev, aspLock: !prev.aspLock }), true)}
            >
              {t.aspectLock}: {state.aspLock ? t.onLabel : t.offLabel}
            </button>
            <button
              type="button"
              className="kar-chip"
              onClick={() => onUpdateEdit((prev) => ({ ...prev, rot: (prev.rot + 1) % 4 }), true)}
            >
              {t.rotate90}
            </button>
            <button
              type="button"
              className={`kar-chip${state.flip ? ' on' : ''}`}
              aria-pressed={Boolean(state.flip)}
              onClick={() => onUpdateEdit((prev) => ({ ...prev, flip: prev.flip ^ 1 }), true)}
            >
              {t.flip}
            </button>
            <button type="button" className="kar-chip" onClick={onAutoStraighten}>
              {t.autoStraighten}
            </button>
            <button
              type="button"
              className={`kar-chip${state.expand ? ' on' : ''}`}
              aria-pressed={state.expand}
              onClick={() =>
                onUpdateEdit(
                  (prev) => {
                    const nextExpand = !prev.expand;
                    // When turning Expand ON from default crop, gently pull out by 8% so user sees edge-extension immediately;
                    // when turning OFF, clamp crop back inside [0..1].
                    const crop = nextExpand
                      ? prev.crop.x === 0 && prev.crop.y === 0 && prev.crop.w === 1 && prev.crop.h === 1
                        ? { x: -0.08, y: -0.08, w: 1.16, h: 1.16 }
                        : prev.crop
                      : {
                          x: Math.max(0, prev.crop.x),
                          y: Math.max(0, prev.crop.y),
                          w: Math.min(1, prev.crop.w),
                          h: Math.min(1, prev.crop.h),
                        };
                    return { ...prev, expand: nextExpand, crop };
                  },
                  true,
                )
              }
            >
              {t.expandToggle}: {state.expand ? t.onLabel : t.offLabel}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <SliderRow
            label={t.geoPerspV}
            value={state.perspV}
            min={-100}
            max={100}
            step={1}
            defaultValue={0}
            locale={locale}
            resetTitle={t.resetTooltip}
            onChange={(perspV) => onUpdateEdit((prev) => ({ ...prev, perspV }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.geoPerspH}
            value={state.perspH}
            min={-100}
            max={100}
            step={1}
            defaultValue={0}
            locale={locale}
            resetTitle={t.resetTooltip}
            onChange={(perspH) => onUpdateEdit((prev) => ({ ...prev, perspH }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.geoDistortion}
            value={state.geoDist}
            min={-100}
            max={100}
            step={1}
            defaultValue={0}
            locale={locale}
            resetTitle={t.resetTooltip}
            onChange={(geoDist) => onUpdateEdit((prev) => ({ ...prev, geoDist }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.geoScale}
            value={state.geoScale}
            min={50}
            max={200}
            step={1}
            defaultValue={100}
            locale={locale}
            displayValue={formatLocalizedPercent(state.geoScale, locale)}
            resetTitle={t.resetTooltip}
            onChange={(geoScale) => onUpdateEdit((prev) => ({ ...prev, geoScale }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.geoOffsetX}
            value={state.offsetX}
            min={-50}
            max={50}
            step={1}
            defaultValue={0}
            locale={locale}
            displayValue={formatLocalizedPercent(state.offsetX, locale)}
            resetTitle={t.resetTooltip}
            onChange={(offsetX) => onUpdateEdit((prev) => ({ ...prev, offsetX }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.geoOffsetY}
            value={state.offsetY}
            min={-50}
            max={50}
            step={1}
            defaultValue={0}
            locale={locale}
            displayValue={formatLocalizedPercent(state.offsetY, locale)}
            resetTitle={t.resetTooltip}
            onChange={(offsetY) => onUpdateEdit((prev) => ({ ...prev, offsetY }), false)}
            onCommit={onCommit}
          />
          <button type="button" className="kar-chip wide" onClick={resetCropAndGeometry}>
            {t.cropReset}
          </button>
        </div>
      )}
    </div>
  );
}
