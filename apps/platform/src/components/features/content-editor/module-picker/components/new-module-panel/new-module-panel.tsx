'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import {
  ModuleKindTiles,
  type TModuleTileLocks,
} from '@platform/components/features/content-editor/module-picker/components/module-kind-tiles/module-kind-tiles';
import { TextLink } from '@platform/components/shared/text-link';
import { UpgradeLinkButton } from '@platform/components/shared/upgrade-link-button';
import { CONTENT_FIELD_LOCK } from '@platform/constants/content-editor';
import { useCanManage } from '@platform/context/content-viewer-provider';
import { moduleTypeLock } from '@platform/utils/content-field-lock/content-field-lock';
import { groupModuleTypesByKind } from '@platform/utils/module-kind-groups/module-kind-groups';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  getModuleCapability,
  type TModuleType,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { isDefined, mapToObj, unique } from 'remeda';

import { newModulePanelVariants } from './new-module-panel-variants';

type TNewModulePanelProps = {
  acceptedTypes: readonly string[];
  pickedType: TMaybeUndefined<TModuleType>;
  placedOnceTypes: ReadonlySet<string>;
  onPick: (type: TModuleType) => void;
};

export const NewModulePanel = ({
  acceptedTypes,
  pickedType,
  placedOnceTypes,
  onPick,
}: TNewModulePanelProps) => {
  const t = useTranslations('modulePicker');
  const tFeature = useTranslations('featuresSettings.toggleLabel');
  const { context } = useContentDocumentForm();
  const canManage = useCanManage();
  const groups = groupModuleTypesByKind(acceptedTypes);
  const types = groups.flatMap((group) => group.types);
  const locks: TModuleTileLocks = mapToObj(types, (type) => [
    type,
    moduleTypeLock(type, context),
  ]);
  const hasPlanLock = types.some(
    (type) => locks[type] === CONTENT_FIELD_LOCK.NOT_ON_PLAN,
  );
  const offCapabilities = unique(
    (canManage ? types : [])
      .filter((type) => locks[type] === CONTENT_FIELD_LOCK.FEATURE_OFF)
      .map(getModuleCapability)
      .filter(isDefined),
  );
  const { root, foot } = newModulePanelVariants();

  return (
    <div className={root()}>
      {groups.map((group) => (
        <ModuleKindTiles
          key={group.kind}
          group={group}
          locks={locks}
          pickedType={pickedType}
          placedOnceTypes={placedOnceTypes}
          onPick={onPick}
        />
      ))}
      {(hasPlanLock || hasLength(offCapabilities)) && (
        <div className={foot()}>
          {offCapabilities.map((capability) => (
            <TextLink key={capability} href={adminRoutes.dashboardFeatures()}>
              {t('featureOff', { feature: tFeature(capability) })}
            </TextLink>
          ))}
          {hasPlanLock && (
            <UpgradeLinkButton>{t('seeGrowth')}</UpgradeLinkButton>
          )}
        </div>
      )}
    </div>
  );
};
