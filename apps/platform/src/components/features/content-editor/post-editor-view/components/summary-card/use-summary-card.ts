'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { useAnnounce } from '@platform/components/shared/live-region';
import { POST_SUMMARY_STATE } from '@platform/constants/post-summary';
import { useToast } from '@platform/context/toast-provider';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

export const useSummaryCard = (summary: TPostSummaryControl) => {
  const t = useTranslations('postEditor.summary');
  const toast = useToast();
  const announce = useAnnounce();
  const { markChanged } = useContentDocumentForm();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  const [stored, setStored] = useState<TMaybeUndefined<TPostSummary>>();
  const { state, current, reload } = summary;
  const previousState = useRef(state);

  useEffect(() => {
    if (
      previousState.current === POST_SUMMARY_STATE.WRITING &&
      state === POST_SUMMARY_STATE.TO_REVIEW
    ) {
      markChanged();
      announce(t(`notes.${POST_SUMMARY_STATE.TO_REVIEW}`));
    }
    previousState.current = state;
  }, [state, announce, markChanged, t]);

  return {
    isDialogOpen,
    openCount,
    stored,
    openDialog: async () => {
      setStored(undefined);
      setOpenCount((count) => count + 1);
      setIsDialogOpen(true);
      const next = await reload();
      setStored((next ?? current).summary);
    },
    closeDialog: () => setIsDialogOpen(false),
    finishSaving: () => {
      setIsDialogOpen(false);
      markChanged();
      toast.success({ message: t('dialog.saved') });
      void reload();
    },
  };
};
