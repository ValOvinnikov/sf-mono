'use client';

import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

type TReferenceCopy = {
  kindOf: (type: string) => string;
  titleOf: (candidate: TReferenceCandidate) => string;
  detailOf: (candidate: TReferenceCandidate) => string;
  targetName: (types: readonly string[], label: string) => string;
};

export const useReferenceCopy = (): TReferenceCopy => {
  const tModel = useTranslations('contentModel');
  const tEditor = useTranslations('contentEditor');
  const tReference = useTranslations('contentDocumentForm.reference');
  const kindOf = (type: string) => tModel(contentModelCopy.typeTitle(type));

  return {
    kindOf,
    titleOf: ({ title, type }) =>
      title ?? untitledContentTitle(tEditor, tModel, type),
    detailOf: ({ type, status }) =>
      tReference('kindAndStatus', {
        kind: kindOf(type),
        status: tEditor(`status.${status}`),
      }),
    targetName: (types, label) =>
      !hasArrayGotMultipleItems(types) && types[0] ? kindOf(types[0]) : label,
  };
};
