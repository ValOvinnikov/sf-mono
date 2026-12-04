'use client';

import { useAlreadyOnPageReason } from '@platform/components/features/content-editor/module-picker/use-already-on-page-reason';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { GrowthBadge } from '@platform/components/shared/growth-badge';
import { Heading } from '@platform/components/shared/heading';
import { SegmentedRadioGroup } from '@platform/components/shared/segmented-control';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  CONTENT_FIELD_LOCK,
  type TContentFieldLock,
} from '@platform/constants/content-editor';
import { MODULE_TYPE_GLYPH_SIZE } from '@platform/constants/module-type-glyph';
import { SEGMENTED_RADIO_LAYOUT } from '@platform/constants/segmented-control';
import type { TModuleKindGroup } from '@platform/utils/module-kind-groups/module-kind-groups';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import {
  getModuleCapability,
  getModulePack,
  MODULE_PACK,
  type TModuleType,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { moduleKindTilesVariants } from './module-kind-tiles-variants';

export type TModuleTileLocks = Partial<Record<TModuleType, TContentFieldLock>>;

type TModuleKindTilesProps = {
  group: TModuleKindGroup;
  locks: TModuleTileLocks;
  pickedType: TMaybeUndefined<TModuleType>;
  placedOnceTypes: ReadonlySet<string>;
  onPick: (type: TModuleType) => void;
};

export const ModuleKindTiles = ({
  group: { kind, types },
  locks,
  pickedType,
  placedOnceTypes,
  onPick,
}: TModuleKindTilesProps) => {
  const t = useTranslations('modulePicker');
  const tFeature = useTranslations('featuresSettings.toggleLabel');
  const { kindOf } = useReferenceCopy();
  const alreadyOnPage = useAlreadyOnPageReason(placedOnceTypes);
  const headingId = useId();

  const lockReason = (type: TModuleType) => {
    const capability = getModuleCapability(type);

    switch (locks[type]) {
      case CONTENT_FIELD_LOCK.NOT_ON_PLAN:
        return getModulePack(type) === MODULE_PACK.STARTER
          ? t('onStarterPlan')
          : t('onGrowthPlan');
      case CONTENT_FIELD_LOCK.FEATURE_OFF:
        return capability && t('featureOff', { feature: tFeature(capability) });
      default:
        return alreadyOnPage(type);
    }
  };

  const planBadge = (type: TModuleType) => {
    if (locks[type] !== CONTENT_FIELD_LOCK.NOT_ON_PLAN) return undefined;

    return getModulePack(type) === MODULE_PACK.STARTER ? (
      <StatusBadge tone={BADGE_TONE.PLAN} hasDot={false}>
        {t('starter')}
      </StatusBadge>
    ) : (
      <GrowthBadge />
    );
  };

  return (
    <div className={moduleKindTilesVariants()}>
      <Heading level={3} size="smallTitle" id={headingId}>
        {t(`kind.${kind}`)}
      </Heading>
      <SegmentedRadioGroup
        layout={SEGMENTED_RADIO_LAYOUT.TILES}
        aria={{ labelledBy: headingId }}
        value={pickedType && types.includes(pickedType) ? pickedType : ''}
        onChange={(type) => {
          const picked = types.find((candidate) => candidate === type);
          if (picked) onPick(picked);
        }}
        options={types.map((type) => ({
          value: type,
          label: kindOf(type),
          glyph: (
            <ModuleTypeGlyph type={type} size={MODULE_TYPE_GLYPH_SIZE.TILE} />
          ),
          badge: planBadge(type),
          lockReason: lockReason(type),
        }))}
      />
    </div>
  );
};
