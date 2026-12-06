import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { revealedFieldPath } from '@platform/utils/content-field-reveal/content-field-reveal';
import { fromContentPathKey } from '@platform/utils/content-path/content-path';
import { replaceSearchParam } from '@platform/utils/replace-search-param/replace-search-param';
import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';
import {
  findContentType,
  type TContentPath,
} from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export type TRevealTarget = {
  fieldPath: TContentPath;
  innerPath: TContentPath;
};

const revealTargetOf = (
  document: TContentDocument,
  path: TContentPath,
): TMaybeUndefined<TRevealTarget> => {
  const type = findContentType(document._type);
  if (type?.kind !== CONTENT_TYPE_KIND.DOCUMENT) return undefined;
  const fieldPath = revealedFieldPath(type, document, path);

  return hasLength(fieldPath)
    ? { fieldPath, innerPath: path.slice(fieldPath.length) }
    : undefined;
};

export const useRevealTarget = (document: TContentDocument) => {
  const linkedField =
    useSearchParams()?.get(CONTENT_EDITOR_SEARCH_PARAM.FIELD) ?? undefined;
  const [handledField, setHandledField] =
    useState<TMaybeUndefined<string>>(undefined);
  const [revealTarget, setRevealTarget] =
    useState<TMaybeUndefined<TRevealTarget>>(undefined);

  if (linkedField !== handledField) {
    setHandledField(linkedField);
    if (linkedField) {
      setRevealTarget(
        revealTargetOf(document, fromContentPathKey(linkedField)),
      );
    }
  }

  useEffect(() => {
    if (!linkedField) return;
    replaceSearchParam(CONTENT_EDITOR_SEARCH_PARAM.FIELD, undefined);
  }, [linkedField]);

  return {
    revealTarget,
    revealField: (path: TContentPath) => {
      const target = revealTargetOf(document, path);
      if (target) setRevealTarget(target);
    },
    endReveal: () => setRevealTarget(undefined),
  };
};
