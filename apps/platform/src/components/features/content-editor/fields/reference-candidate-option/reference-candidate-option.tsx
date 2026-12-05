'use client';

import type { TReferenceCandidate } from '@platform/utils/reference-candidate/reference-candidate';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';

import { referenceCandidateOptionVariants } from './reference-candidate-option-variants';

export type TReferenceCandidateOptionProps = {
  candidate: TReferenceCandidate;
};

export const ReferenceCandidateOption = ({
  candidate,
}: TReferenceCandidateOptionProps) => {
  const { titleOf, detailOf } = useReferenceCopy();
  const { root, title, meta } = referenceCandidateOptionVariants();

  return (
    <span className={root()}>
      <span className={title()}>{titleOf(candidate)}</span>
      <span className={meta()}>{detailOf(candidate)}</span>
    </span>
  );
};
