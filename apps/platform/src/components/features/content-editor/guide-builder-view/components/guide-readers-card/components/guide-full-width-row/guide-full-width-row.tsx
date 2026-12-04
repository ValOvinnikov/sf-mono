'use client';

import { GuideSettingRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-setting-row/guide-setting-row';
import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { SHOW_SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model/fields';
import { useTranslations } from 'next-intl';

export type TGuideFullWidthRowProps = {
  switches: TGuideSwitches;
  page: TGuideDraftPage;
  title: string;
};

export const GuideFullWidthRow = ({
  switches,
  page,
  title,
}: TGuideFullWidthRowProps) => {
  const t = useTranslations('guide');

  return (
    <GuideSettingRow
      switches={switches}
      page={page}
      field={SHOW_SECTION_NAVIGATION_FIELD}
      label={t('fullWidth', { title })}
      hint={t('fullWidthHint')}
      isInverted={true}
    />
  );
};
