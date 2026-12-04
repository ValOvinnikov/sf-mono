'use client';

import { GuideFullWidthRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/components/guide-full-width-row/guide-full-width-row';
import { GuideSettingRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-setting-row/guide-setting-row';
import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { Card } from '@platform/components/shared/card';
import {
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

type TGuideFullWidth = {
  page: TGuideDraftPage;
  title: string;
};

export type TGuideReadersCardProps = {
  switches: TGuideSwitches;
  top: TGuideDraftPage;
  fullWidth: TMaybeUndefined<TGuideFullWidth>;
};

export const GuideReadersCard = ({
  switches,
  top,
  fullWidth,
}: TGuideReadersCardProps) => {
  const t = useTranslations('guide');

  return (
    <Card>
      <Card.Header
        title={t('readersTitle')}
        supportingText={t('readersDescription')}
      />
      <Card.Body>
        <GuideSettingRow
          switches={switches}
          page={top}
          field={SHOW_PREVIOUS_NEXT_LINKS_FIELD}
          label={t('previousNext')}
          hint={t('previousNextHint')}
        />
        <GuideSettingRow
          switches={switches}
          page={top}
          field={SHOW_SUB_PAGES_IN_NAVIGATION_FIELD}
          label={t('subPages')}
          hint={t('subPagesHint')}
        />
        {fullWidth && (
          <GuideFullWidthRow
            switches={switches}
            page={fullWidth.page}
            title={fullWidth.title}
          />
        )}
      </Card.Body>
    </Card>
  );
};
