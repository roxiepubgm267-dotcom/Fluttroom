import { useState } from 'react';
import { formatLocalizedPercent } from '../../lib/format';
import type { TranslationDict, TranslationKey } from '../../lib/i18n';
import { MASK_SLIDERS, MASK_SUB_TABS } from '../../lib/presets';
import type { MaskLayer, MaskSubTabId, MaskType } from '../../types/editor';
import { PlusIcon } from '../Icons';
import { SliderRow } from '../SliderRow';

interface MaskPanelProps {
  t: TranslationDict;
  locale: string;
  masks: MaskLayer[];
  selectedMaskId: string | null;
  showOverlay: boolean;
  brushSize: number;
  onSelectMask: (id: string | null) => void;
  onAddMask: (type: MaskType) => void;
  onDeleteMask: (id: string) => void;
  onToggleOverlay: () => void;
  onChangeBrushSize: (size: number) => void;
  onUpdateMask: (id: string, updater: (m: MaskLayer) => MaskLayer, commit?: boolean) => void;
  onCommit: () => void;
}

const MASK_TAB_LABEL_KEYS: Record<MaskSubTabId, TranslationKey> = {
  light: 'maskTabLight',
  color: 'maskTabColor',
  fx: 'maskTabFx',
  detail: 'maskTabDetail',
  optics: 'maskTabOptics',
};

export function MaskPanel({
  t,
  locale,
  masks,
  selectedMaskId,
  showOverlay,
  brushSize,
  onSelectMask,
  onAddMask,
  onDeleteMask,
  onToggleOverlay,
  onChangeBrushSize,
  onUpdateMask,
  onCommit,
}: MaskPanelProps) {
  const [addingMenu, setAddingMenu] = useState(false);
  const [maskTab, setMaskTab] = useState<MaskSubTabId>('light');

  const activeMask = masks.find((m) => m.id === selectedMaskId) ?? masks[0] ?? null;

  const handlePickType = (type: MaskType) => {
    setAddingMenu(false);
    onAddMask(type);
  };

  return (
    <div>
      {/* Mask bar: + button & existing masks */}
      <div className="kar-chips" role="group" aria-label={t.tool_mask}>
        <button
          type="button"
          className="kar-chip pri-chip"
          aria-label={t.maskAdd}
          aria-expanded={addingMenu}
          onClick={() => setAddingMenu((prev) => !prev)}
        >
          <PlusIcon />
          <span>{t.maskAdd}</span>
        </button>

        {masks.map((m) => {
          const selected = activeMask?.id === m.id;
          return (
            <button
              key={m.id}
              type="button"
              className={`kar-chip${selected ? ' on' : ''}`}
              aria-pressed={selected}
              onClick={() => onSelectMask(m.id)}
            >
              {m.name}
            </button>
          );
        })}
      </div>

      {/* Add-mask type picker */}
      {addingMenu && (
        <div className="kar-chips kar-mask-picker" data-testid="mask-type-picker">
          <button type="button" className="kar-chip" onClick={() => handlePickType('brush')}>
            {t.maskBrush}
          </button>
          <button type="button" className="kar-chip" onClick={() => handlePickType('linear')}>
            {t.maskLinear}
          </button>
          <button type="button" className="kar-chip" onClick={() => handlePickType('radial')}>
            {t.maskRadial}
          </button>
          <button type="button" className="kar-chip" onClick={() => handlePickType('luminance')}>
            {t.maskLuminance}
          </button>
        </div>
      )}

      {!activeMask ? (
        <p className="kar-note">{t.maskEmptyHint}</p>
      ) : (
        <div>
          {/* Mask property controls: Add/Subtract, Invert, Overlay, Delete */}
          <div className="kar-chips">
            <button
              type="button"
              className={`kar-chip sm${activeMask.mode === 'add' ? ' on' : ''}`}
              aria-pressed={activeMask.mode === 'add'}
              onClick={() => onUpdateMask(activeMask.id, (m) => ({ ...m, mode: 'add' }), true)}
            >
              {t.maskAddMode}
            </button>
            <button
              type="button"
              className={`kar-chip sm${activeMask.mode === 'subtract' ? ' on' : ''}`}
              aria-pressed={activeMask.mode === 'subtract'}
              onClick={() => onUpdateMask(activeMask.id, (m) => ({ ...m, mode: 'subtract' }), true)}
            >
              {t.maskSubtractMode}
            </button>
            <button
              type="button"
              className={`kar-chip sm${activeMask.invert ? ' on' : ''}`}
              aria-pressed={activeMask.invert}
              onClick={() => onUpdateMask(activeMask.id, (m) => ({ ...m, invert: !m.invert }), true)}
            >
              {t.maskInvert}
            </button>
            <button
              type="button"
              className={`kar-chip sm${showOverlay ? ' on' : ''}`}
              aria-pressed={showOverlay}
              onClick={onToggleOverlay}
            >
              {t.maskOverlay}
            </button>
            <button
              type="button"
              className="kar-chip sm danger-chip"
              onClick={() => onDeleteMask(activeMask.id)}
            >
              {t.maskDelete}
            </button>
          </div>

          <SliderRow
            label={t.maskFeather}
            value={activeMask.feather}
            min={0}
            max={100}
            step={1}
            defaultValue={50}
            locale={locale}
            displayValue={formatLocalizedPercent(activeMask.feather, locale)}
            resetTitle={t.resetTooltip}
            onChange={(feather) => onUpdateMask(activeMask.id, (m) => ({ ...m, feather }), false)}
            onCommit={onCommit}
          />

          {activeMask.type === 'brush' && (
            <SliderRow
              label={t.maskBrushSize}
              value={brushSize}
              min={5}
              max={100}
              step={1}
              defaultValue={28}
              locale={locale}
              resetTitle={t.resetTooltip}
              onChange={onChangeBrushSize}
            />
          )}

          {activeMask.type === 'luminance' && (
            <>
              <SliderRow
                label={t.maskLumMin}
                value={activeMask.lumMin}
                min={0}
                max={100}
                step={1}
                defaultValue={55}
                locale={locale}
                displayValue={formatLocalizedPercent(activeMask.lumMin, locale)}
                resetTitle={t.resetTooltip}
                onChange={(lumMin) => onUpdateMask(activeMask.id, (m) => ({ ...m, lumMin }), false)}
                onCommit={onCommit}
              />
              <SliderRow
                label={t.maskLumMax}
                value={activeMask.lumMax}
                min={0}
                max={100}
                step={1}
                defaultValue={100}
                locale={locale}
                displayValue={formatLocalizedPercent(activeMask.lumMax, locale)}
                resetTitle={t.resetTooltip}
                onChange={(lumMax) => onUpdateMask(activeMask.id, (m) => ({ ...m, lumMax }), false)}
                onCommit={onCommit}
              />
            </>
          )}

          {activeMask.type !== 'luminance' && <p className="kar-note">{t.maskPaintHint}</p>}

          {/* Mask's own 5 adjustment tabs: Light, Color, Effects, Detail, Optics */}
          <div className="kar-subtabs compact" role="tablist" aria-label={activeMask.name}>
            {MASK_SUB_TABS.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={maskTab === id}
                className={`kar-subtab${maskTab === id ? ' on' : ''}`}
                onClick={() => setMaskTab(id)}
              >
                <span>{t[MASK_TAB_LABEL_KEYS[id]]}</span>
              </button>
            ))}
          </div>

          {MASK_SLIDERS[maskTab].map((spec) => (
            <SliderRow
              key={`${activeMask.id}-${spec.key}`}
              label={t[spec.labelKey as TranslationKey]}
              value={activeMask.adj[spec.key]}
              min={spec.min ?? -100}
              max={spec.max ?? 100}
              step={spec.step ?? 1}
              defaultValue={0}
              locale={locale}
              resetTitle={t.resetTooltip}
              onChange={(val) =>
                onUpdateMask(
                  activeMask.id,
                  (m) => ({ ...m, adj: { ...m.adj, [spec.key]: val } }),
                  false,
                )
              }
              onCommit={onCommit}
            />
          ))}
        </div>
      )}
    </div>
  );
}
