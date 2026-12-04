import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor';
import { revealedFieldPath } from '@platform/utils/content-field-reveal/content-field-reveal';
import { fromContentPathKey } from '@platform/utils/content-path/content-path';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TContentPath,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

export type TRevealTarget = { fieldPath: TContentPath };

const revealTargetOf = (
  document: TContentDocument,
  path: TContentPath,
): TMaybeUndefined<TRevealTarget> => {
  const type = findContentType(document._type);
  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return undefined;

  return { fieldPath: revealedFieldPath(type, document, path) };
};

export const useRevealTarget = (document: TContentDocument) => {
  const linkedField = useSearchParams()?.get(CONTENT_EDITOR_SEARCH_PARAM.FIELD);
  const [revealTarget, setRevealTarget] = useState(() =>
    linkedField
      ? revealTargetOf(document, fromContentPathKey(linkedField))
      : undefined,
  );

  return {
    revealTarget,
    revealField: (path: TContentPath) => {
      const target = revealTargetOf(document, path);
      if (target) setRevealTarget(target);
    },
    endReveal: () => setRevealTarget(undefined),
  };
};
