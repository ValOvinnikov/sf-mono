'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import type { TReferenceFilter } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState, useTransition } from 'react';

export type TReferenceSource = {
  types: readonly string[];
  filter: TMaybeUndefined<TReferenceFilter>;
};

type TReferenceCandidates = {
  candidates: TMaybeUndefined<readonly TReferenceCandidate[]>;
  isLoading: boolean;
  load: () => void;
};

export const useReferenceCandidates = ({
  types,
  filter,
}: TReferenceSource): TReferenceCandidates => {
  const { document, references, rememberReferences } = useContentDocumentForm();
  const [candidates, setCandidates] =
    useState<TMaybeUndefined<readonly TReferenceCandidate[]>>();
  const [isLoading, startLoading] = useTransition();

  const load = () => {
    if (candidates || isLoading) return;

    startLoading(async () => {
      const result = await listReferenceCandidatesAction({
        tenantId: references.tenantId,
        documentId: document._id,
        types: [...types],
        filter,
      });

      if (result.isLoaded) {
        setCandidates(result.candidates);
        rememberReferences(result.candidates);
      }
    });
  };

  return { candidates, isLoading, load };
};
