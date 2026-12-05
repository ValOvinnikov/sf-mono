'use client';

import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import { pageTypeKind } from '@platform/utils/page-kind/page-kind';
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
  const { root, text, title, meta } = referenceCandidateOptionVariants();
  const kind = pageTypeKind(candidate.type);

  return (
    <span className={root()}>
      {kind && <PageKindGlyph kind={kind} size={CONTENT_GLYPH_SIZE.ROW} />}
      <span className={text()}>
        <span className={title()}>{titleOf(candidate)}</span>
        <span className={meta()}>{detailOf(candidate)}</span>
      </span>
    </span>
  );
};
