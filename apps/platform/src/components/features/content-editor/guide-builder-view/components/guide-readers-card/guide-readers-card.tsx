'use client';

import { GuideFullWidthRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/components/guide-full-width-row/guide-full-width-row';
import { GuideSettingRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-setting-row/guide-setting-row';
import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { Card } from '@platform/components/shared/card';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import {
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export type TGuideReadersCardProps = {
  switches: TGuideSwitches;
  top: TGuideDraftPage;
  chosen: TPageTreeRow;
  chosenPage: TMaybeUndefined<TGuideDraftPage>;
};

export const GuideReadersCard = ({
  switches,
  top,
  chosen,
  chosenPage,
}: TGuideReadersCardProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(chosen);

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
        {chosenPage && (
          <GuideFullWidthRow
            switches={switches}
            page={chosenPage}
            title={title}
          />
        )}
      </Card.Body>
    </Card>
  );
};
