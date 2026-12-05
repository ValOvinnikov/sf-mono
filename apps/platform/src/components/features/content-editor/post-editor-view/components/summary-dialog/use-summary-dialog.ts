'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { changedElsewhereOf } from '@platform/components/features/content-editor/content-document-form/changed-elsewhere-of';
import type { TSavePostSummary } from '@platform/server/content/save-post-summary-result';
import { findPostSummaryProblem } from '@platform/utils/post-summary-problem/post-summary-problem';
import { postSummarySchema } from '@platform/utils/post-summary-schema/post-summary-schema';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';
import { countBlockWords, hasBlockText } from '@shinefold/utils/portable-text';
import { useState } from 'react';

type TUseSummaryDialogOptions = {
  stored: TMaybeUndefined<TPostSummary>;
  save: TSavePostSummary;
  onSaved: () => void;
  onChangedElsewhere: () => void;
};

export const useSummaryDialog = ({
  stored,
  save,
  onSaved,
  onChangedElsewhere,
}: TUseSummaryDialogOptions) => {
  const [edited, setEdited] = useState<TPostSummary>();
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const { context, draftSave } = useContentDocumentForm();
  const summary = edited ?? stored ?? [];
  const hasText = hasBlockText(summary);
  const problem = findPostSummaryProblem(summary, context);
  const canSave = Boolean(stored) && hasText && !problem;

  return {
    summary,
    wordCount: countBlockWords(summary),
    problem: hasText ? problem : undefined,
    canSave,
    isPending,
    hasFailed,
    change: (next: unknown[]) => {
      const parsed = postSummarySchema.safeParse(next);
      if (parsed.success) setEdited(parsed.data);
    },
    save: async () => {
      if (!canSave) return;

      setIsPending(true);
      setHasFailed(false);
      const result = await draftSave.runInsteadOfSave((revision) =>
        settleAction(save({ summary, revision })),
      );
      setIsPending(false);
      if (isOutcomeSuccess(result)) draftSave.adoptRevision(result.revision);
      draftSave.resumeSaving();

      const changedElsewhere = changedElsewhereOf(result);
      if (isOutcomeSuccess(result)) {
        onSaved();
      } else if (changedElsewhere) {
        draftSave.noteChangedElsewhere(changedElsewhere);
        onChangedElsewhere();
      } else {
        setHasFailed(true);
      }
    },
  };
};
