import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { useState } from 'react';
import { indexBy } from 'remeda';

import type { TContentReferences } from './content-document-form-types';

export const useReferencedDocuments = ({
  tenantId,
  documents: initialDocuments,
}: TContentReferences) => {
  const [documents, setDocuments] = useState(initialDocuments);

  return {
    references: { tenantId, documents },
    rememberReferences: (candidates: readonly TReferenceCandidate[]) =>
      setDocuments((current) => ({
        ...current,
        ...indexBy(candidates, ({ id }) => id),
      })),
  };
};
