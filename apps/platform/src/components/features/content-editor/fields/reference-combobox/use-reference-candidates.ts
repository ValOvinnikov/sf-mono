'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import type {
  TReferenceCandidate,
  TReferenceSource,
} from '@platform/utils/reference-candidate/reference-candidate';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState, useTransition } from 'react';

type TReferenceCandidates = {
  candidates: TMaybeUndefined<readonly TReferenceCandidate[]>;
  isLoading: boolean;
  isFailed: boolean;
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
  const [isFailed, setIsFailed] = useState(false);

  const load = () => {
    if (candidates || isLoading) return;

    startLoading(async () => {
      const result = await listReferenceCandidatesAction({
        tenantId: references.tenantId,
        documentId: document._id,
        types: [...types],
        filter,
      });

      setIsFailed(!result.isLoaded);
      if (result.isLoaded) {
        setCandidates(result.candidates);
        rememberReferences(result.candidates);
      }
    });
  };

  return { candidates, isLoading, isFailed, load };
};
