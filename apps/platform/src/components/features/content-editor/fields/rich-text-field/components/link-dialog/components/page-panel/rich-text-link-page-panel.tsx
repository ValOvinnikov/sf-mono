'use client';

import { useReferenceCandidates } from '@platform/components/features/content-editor/fields/reference-combobox';
import { RichTextLinkSearch } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/link-search/rich-text-link-search';
import { RichTextLinkResultOption } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/result-option/rich-text-link-result-option';
import { linkPageReferenceField } from '@platform/utils/link-document-type/link-document-type';
import { toReferenceSource } from '@platform/utils/reference-value/reference-value';
import { useReferenceCopy } from '@platform/utils/use-reference-copy/use-reference-copy';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useEffectEvent, useMemo } from 'react';

export type TRichTextLinkPagePanelProps = {
  pageId: TMaybeUndefined<string>;
  onChoose: (pageId: TMaybeUndefined<string>) => void;
};

export const RichTextLinkPagePanel = ({
  pageId,
  onChoose,
}: TRichTextLinkPagePanelProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const { titleOf, detailOf } = useReferenceCopy();
  const source = useMemo(() => {
    const field = linkPageReferenceField();

    return toReferenceSource(field ? [field] : []);
  }, []);
  const { candidates, isLoading, isFailed, load } =
    useReferenceCandidates(source);
  const items = candidates ?? [];

  const loadOnOpen = useEffectEvent(load);

  useEffect(() => loadOnOpen(), []);

  return (
    <RichTextLinkSearch
      results={{ items, isLoading, isFailed }}
      value={items.find(({ id }) => id === pageId) ?? null}
      onChange={(candidate) => onChoose(candidate?.id)}
      toLabel={titleOf}
      renderItem={(candidate) => (
        <RichTextLinkResultOption
          title={titleOf(candidate)}
          address={candidate.address}
          detail={detailOf(candidate)}
        />
      )}
      copy={{
        placeholder: t('findPage'),
        noMatch: (search) => t('noPageMatch', { search }),
      }}
    />
  );
};
