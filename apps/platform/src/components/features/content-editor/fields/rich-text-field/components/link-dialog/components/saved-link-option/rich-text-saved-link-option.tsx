'use client';

import { RichTextLinkResultOption } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-dialog/components/result-option/rich-text-link-result-option';
import { RICH_TEXT_LINK_TARGET } from '@platform/constants/rich-text-link';
import type { TRichTextLink } from '@platform/server/content/rich-text-link-result';
import { LINK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export type TRichTextSavedLinkOptionProps = {
  link: TRichTextLink;
};

export const savedLinkTitle = ({ title, page, url, id }: TRichTextLink) =>
  title ?? page?.title ?? url ?? id;

export const RichTextSavedLinkOption = ({
  link,
}: TRichTextSavedLinkOptionProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const { linkType, page, url } = link;
  const isExternal = linkType === LINK_TYPE.EXTERNAL;

  return (
    <RichTextLinkResultOption
      title={savedLinkTitle(link)}
      address={isExternal ? url : page?.address}
      detail={t(
        `targets.${isExternal ? RICH_TEXT_LINK_TARGET.ADDRESS : RICH_TEXT_LINK_TARGET.PAGE}`,
      )}
    />
  );
};
