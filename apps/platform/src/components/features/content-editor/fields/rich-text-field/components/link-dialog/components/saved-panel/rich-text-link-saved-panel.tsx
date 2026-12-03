'use client';

import { RichTextLinkSearch } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/link-search/rich-text-link-search';
import {
  RichTextSavedLinkOption,
  savedLinkTitle,
} from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/saved-link-option/rich-text-saved-link-option';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import type { TMaybeNull } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { useSavedLinks } from './use-saved-links';

export type TRichTextLinkSavedPanelProps = {
  tenantId: string;
  link: TMaybeNull<TRichTextLink>;
  onChoose: (link: TMaybeNull<TRichTextLink>) => void;
};

export const RichTextLinkSavedPanel = ({
  tenantId,
  link,
  onChoose,
}: TRichTextLinkSavedPanelProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const { links, isLoading, isFailed } = useSavedLinks(tenantId);

  return (
    <RichTextLinkSearch
      results={{ items: links, isLoading, isFailed }}
      value={link}
      onChange={onChoose}
      toLabel={savedLinkTitle}
      renderItem={(option) => <RichTextSavedLinkOption link={option} />}
      copy={{
        placeholder: t('findSavedLink'),
        noMatch: (search) => t('noSavedLinkMatch', { search }),
      }}
    />
  );
};
