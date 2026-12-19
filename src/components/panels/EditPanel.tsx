import { useEffect, useRef, useState } from 'react';
import { formatLocalizedPercent } from '../../lib/format';
import type { TranslationDict, TranslationKey } from '../../lib/i18n';
import { applyEffects, applyGeometry, createDefaultEdit } from '../../lib/imageProcessing';
import { BAND_COLORS, EDIT_SLIDERS, EDIT_SUB_TABS } from '../../lib/presets';
import { COLOR_PROFILES } from '../../lib/profiles';
import type {
  BlurMode,
  EditState,
  EditSubTabId,
  ProfileId,
  ScalarEditKey,
} from '../../types/editor';
import { EditSubTabIcon } from '../Icons';
import { SliderRow } from '../SliderRow';

interface EditPanelProps {
  t: TranslationDict;
  locale: string;
  srcCanvas: HTMLCanvasElement | null;
  state: EditState;
  subTab: EditSubTabId;
  onSelectSubTab: (tab: EditSubTabId) => void;
  onUpdateEdit: (updater: (prev: EditState) => EditState, commitNow?: boolean) => void;
  onCommit: () => void;
}

function ProfileThumb({
  srcCanvas,
  profileId,
}: {
  srcCanvas: HTMLCanvasElement | null;
  profileId: ProfileId;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !srcCanvas) return;
    const sample = applyGeometry(srcCanvas, createDefaultEdit(), 96, true);
    const previewState = {
      ...createDefaultEdit(),
      profile: profileId,
      profileAmt: 100,
    };
    applyEffects(sample, previewState, false);
    cv.width = sample.width;
    cv.height = sample.height;
    const ctx = cv.getContext('2d');
    if (ctx) ctx.drawImage(sample, 0, 0);
  }, [srcCanvas, profileId]);

  return <canvas ref={ref} />;
}

export function EditPanel({
  t,
  locale,
  srcCanvas,
  state,
  subTab,
  onSelectSubTab,
  onUpdateEdit,
  onCommit,
}: EditPanelProps) {
  const [band, setBand] = useState(0);

  const setScalar = (key: ScalarEditKey, val: number) => {
    onUpdateEdit((prev) => ({ ...prev, [key]: val }), false);
  };

  const setBandChannel = (channel: 'h' | 's' | 'l', val: number) => {
    onUpdateEdit((prev) => {
      const nextArr = [...prev[channel]];
      nextArr[band] = val;
      return { ...prev, [channel]: nextArr };
    }, false);
  };

  const sliders = EDIT_SLIDERS[subTab];

  return (
    <div>
      <div className="kar-subtabs" role="tablist" aria-label={t.tool_edit}>
        {EDIT_SUB_TABS.map((id) => {
          const label = t[`edit_${id}` as TranslationKey];
          const active = id === subTab;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`kar-subtab${active ? ' on' : ''}`}
              onClick={() => onSelectSubTab(id)}
            >
              <EditSubTabIcon id={id} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Standard Slider Tabs (Light, Color, Effects, Detail, Optics) */}
      {sliders && (
        <div>
          {sliders.map((spec) => (
            <SliderRow
              key={spec.key}
              label={t[spec.labelKey as TranslationKey]}
              value={state[spec.key]}
              min={spec.min ?? -100}
              max={spec.max ?? 100}
              step={spec.step ?? 1}
              locale={locale}
              resetTitle={t.resetTooltip}
              onChange={(v) => setScalar(spec.key, v)}
              onCommit={onCommit}
            />
          ))}

          {/* Preserve full 8-band HSL Color Mixer inside Color tab */}
          {subTab === 'color' && (
            <div className="kar-subblock">
              <div className="kar-subblock-title">{t.colorMixTitle}</div>
              <div className="kar-chips" role="group" aria-label={t.colorMixTitle}>
                {BAND_COLORS.map((color, idx) => {
                  const bandName = t[`band_${idx}` as TranslationKey];
                  return (
                    <button
                      key={color}
                      type="button"
                      className={`kar-dot${idx === band ? ' on' : ''}`}
                      style={{ background: color }}
                      aria-label={bandName}
                      aria-pressed={idx === band}
                      onClick={() => setBand(idx)}
                    />
                  );
                })}
              </div>
              {(
                [
                  [t.mixHue, 'h'],
                  [t.mixSat, 's'],
                  [t.mixLum, 'l'],
                ] as const
              ).map(([channelLabel, channel]) => (
                <SliderRow
                  key={`${band}-${channel}`}
                  label={`${t[`band_${band}` as TranslationKey]} · ${channelLabel}`}
                  value={state[channel][band]}
                  min={-100}
                  max={100}
                  step={1}
                  locale={locale}
                  resetTitle={t.resetTooltip}
                  onChange={(v) => setBandChannel(channel, v)}
                  onCommit={onCommit}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lens Blur Tab */}
      {subTab === 'blur' && (
        <div>
          <div className="kar-chips" role="group" aria-label={t.edit_blur}>
            {(
              [
                ['radial', t.blurModeRadial],
                ['linear', t.blurModeLinear],
              ] as Array<[BlurMode, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                className={`kar-chip${state.blurMode === mode ? ' on' : ''}`}
                aria-pressed={state.blurMode === mode}
                onClick={() => onUpdateEdit((prev) => ({ ...prev, blurMode: mode }), true)}
              >
                {label}
              </button>
            ))}
          </div>

          <SliderRow
            label={t.blurAmount}
            value={state.blurAmt}
            min={0}
            max={100}
            step={1}
            defaultValue={0}
            locale={locale}
            displayValue={formatLocalizedPercent(state.blurAmt, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, blurAmt: v }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.blurSize}
            value={state.blurSize}
            min={5}
            max={80}
            step={1}
            defaultValue={28}
            locale={locale}
            displayValue={formatLocalizedPercent(state.blurSize, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, blurSize: v }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.blurFeather}
            value={state.blurFeather}
            min={5}
            max={100}
            step={1}
            defaultValue={45}
            locale={locale}
            displayValue={formatLocalizedPercent(state.blurFeather, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, blurFeather: v }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.blurCenterX}
            value={state.blurX}
            min={0}
            max={100}
            step={1}
            defaultValue={50}
            locale={locale}
            displayValue={formatLocalizedPercent(state.blurX, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, blurX: v }), false)}
            onCommit={onCommit}
          />
          <SliderRow
            label={t.blurCenterY}
            value={state.blurY}
            min={0}
            max={100}
            step={1}
            defaultValue={50}
            locale={locale}
            displayValue={formatLocalizedPercent(state.blurY, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, blurY: v }), false)}
            onCommit={onCommit}
          />
          <p className="kar-note">{t.blurDragHint}</p>
        </div>
      )}

      {/* Color / Film Profiles Tab */}
      {subTab === 'profiles' && (
        <div>
          <SliderRow
            label={t.profileIntensity}
            value={state.profileAmt}
            min={0}
            max={100}
            step={1}
            defaultValue={100}
            locale={locale}
            displayValue={formatLocalizedPercent(state.profileAmt, locale)}
            resetTitle={t.resetTooltip}
            onChange={(v) => onUpdateEdit((prev) => ({ ...prev, profileAmt: v }), false)}
            onCommit={onCommit}
          />
          <div className="kar-pg" data-testid="profiles-grid">
            {COLOR_PROFILES.map((prof) => {
              const active = state.profile === prof.id;
              return (
                <div key={prof.id} className={`kar-pg-item${active ? ' on' : ''}`}>
                  <button
                    type="button"
                    className="kar-pg-btn"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateEdit(
                        (prev) => ({
                          ...prev,
                          profile: prof.id,
                          profileAmt: prev.profileAmt === 0 ? 100 : prev.profileAmt,
                        }),
                        true,
                      )
                    }
                  >
                    <ProfileThumb srcCanvas={srcCanvas} profileId={prof.id} />
                    <span>{t[prof.labelKey]}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
