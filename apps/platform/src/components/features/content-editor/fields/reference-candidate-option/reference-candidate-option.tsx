'use client';

import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import { useTranslations } from 'next-intl';

import { referenceCandidateOptionVariants } from './reference-candidate-option-variants';

export type TReferenceCandidateOptionProps = {
  candidate: TReferenceCandidate;
};

export const ReferenceCandidateOption = ({
  candidate,
}: TReferenceCandidateOptionProps) => {
  const t = useTranslations('contentDocumentForm.reference');
  const tEditor = useTranslations('contentEditor');
  const { kindOf, titleOf } = useReferenceCopy();
  const { root, title, meta } = referenceCandidateOptionVariants();

  return (
    <span className={root()}>
      <span className={title()}>{titleOf(candidate)}</span>
      <span className={meta()}>
        {t('kindAndStatus', {
          kind: kindOf(candidate.type),
          status: tEditor(`status.${candidate.status}`),
        })}
      </span>
    </span>
  );
};
