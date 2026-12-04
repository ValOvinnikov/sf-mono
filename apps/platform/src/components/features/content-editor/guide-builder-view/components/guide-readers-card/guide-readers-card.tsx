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

import { GuideChosenPageRow } from './components/guide-chosen-page-row/guide-chosen-page-row';

export type TGuideReadersCardProps = {
  switches: TGuideSwitches;
  top: TGuideDraftPage;
  chosen: { id: string; title: string };
  onChosenSaved: (savedAt: TMaybeUndefined<Date>) => void;
};

export const GuideReadersCard = ({
  switches,
  top,
  chosen,
  onChosenSaved,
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
        {chosen.id === top.draft.document._id ? (
          <GuideFullWidthRow
            switches={switches}
            page={top}
            title={chosen.title}
          />
        ) : (
          <GuideChosenPageRow
            key={chosen.id}
            switches={switches}
            pageId={chosen.id}
            title={chosen.title}
            onSaved={onChosenSaved}
          />
        )}
      </Card.Body>
    </Card>
  );
};
