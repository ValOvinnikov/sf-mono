import { revealedFieldPath } from '@platform/utils/content-field-reveal/content-field-reveal';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { useState } from 'react';

export type TRevealTarget = { fieldPath: TContentPath };

export const useRevealTarget = (document: TContentDocument) => {
  const [revealTarget, setRevealTarget] = useState<TRevealTarget>();

  return {
    revealTarget,
    revealField: (path: TContentPath) => {
      const type = findContentType(document._type);
      if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return;

      setRevealTarget({ fieldPath: revealedFieldPath(type, document, path) });
    },
    endReveal: () => setRevealTarget(undefined),
  };
};
