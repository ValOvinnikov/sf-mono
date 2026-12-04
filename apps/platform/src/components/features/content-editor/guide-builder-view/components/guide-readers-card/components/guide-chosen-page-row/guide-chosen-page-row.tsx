'use client';

import { GuideChosenPageDraft } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/components/guide-chosen-page-draft/guide-chosen-page-draft';
import { useGuidePageLoad } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-load';
import type { TGuideSwitches } from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { useToast } from '@platform/context/toast-provider';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export type TGuideChosenPageRowProps = {
  switches: TGuideSwitches;
  pageId: string;
  title: string;
  onSaved: (savedAt: TMaybeUndefined<Date>) => void;
};

export const GuideChosenPageRow = ({
  switches,
  pageId,
  title,
  onSaved,
}: TGuideChosenPageRowProps) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const toast = useToast();
  const { page, isReloading, reload } = useGuidePageLoad(
    switches.tenantId,
    pageId,
    () => toast.error({ message: t('loadFailed') }),
  );

  return (
    page && (
      <GuideChosenPageDraft
        key={page.loaded.revision}
        switches={switches}
        page={page}
        title={title}
        onSaved={onSaved}
        reload={{ isPending: isReloading, onClick: reload }}
      />
    )
  );
};
