'use client';

import type { TSavePostSummary } from '@platform/server/content/save-post-summary-action';
import { findPostSummaryProblem } from '@platform/utils/post-summary-problem/post-summary-problem';
import { postSummarySchema } from '@platform/utils/post-summary-schema/post-summary-schema';
import { isOutcomeSuccess } from '@shinefold/config';
import type { TMaybeUndefined, TPostSummary } from '@shinefold/config/types';
import { countBlockWords, hasBlockText } from '@shinefold/utils/portable-text';
import { useState } from 'react';

type TUseSummaryDialogOptions = {
  stored: TMaybeUndefined<TPostSummary>;
  save: TSavePostSummary;
  onSaved: () => void;
};

export const useSummaryDialog = ({
  stored,
  save,
  onSaved,
}: TUseSummaryDialogOptions) => {
  const [edited, setEdited] = useState<TPostSummary>();
  const [isPending, setIsPending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const summary = edited ?? stored ?? [];
  const problem = findPostSummaryProblem(summary);
  const canSave = Boolean(stored) && !problem && hasBlockText(summary);

  return {
    summary,
    wordCount: countBlockWords(summary),
    problem,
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
      const result = await save({ summary }).catch(() => undefined);
      setIsPending(false);

      if (result && isOutcomeSuccess(result)) {
        onSaved();
      } else {
        setHasFailed(true);
      }
    },
  };
};
