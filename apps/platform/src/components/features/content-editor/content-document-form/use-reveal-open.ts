import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import { useContentDocumentForm } from './content-document-form-provider';
import type { TRevealTarget } from './use-reveal-target';

export const useRevealOpen = (
  open: (fieldPath: TContentPath, innerPath: TContentPath) => void,
) => {
  const { revealTarget } = useContentDocumentForm();
  const [handled, setHandled] = useState<TMaybeUndefined<TRevealTarget>>();

  if (revealTarget && revealTarget !== handled) {
    setHandled(revealTarget);
    open(revealTarget.fieldPath, revealTarget.innerPath);
  }
};
