'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TAiSuggestField } from '@platform/constants/post-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

type TAiPublishReport = {
  filled: readonly TAiSuggestField[];
  unfilled: readonly TAiSuggestField[];
};

type THeldReport = { report: TAiPublishReport; publishCount: number };

export const useAiPublishReport = () => {
  const { publishCount } = useContentDocumentForm();
  const [held, setHeld] = useState<TMaybeUndefined<THeldReport>>();

  return {
    shown: held && publishCount > held.publishCount ? held.report : undefined,
    hold: (report: TAiPublishReport) => setHeld({ report, publishCount }),
    dismiss: () => setHeld(undefined),
  };
};
