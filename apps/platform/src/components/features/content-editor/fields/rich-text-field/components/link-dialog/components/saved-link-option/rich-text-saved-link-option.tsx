'use client';

import { referenceCandidateOptionVariants } from '@platform/components/features/content-editor/fields/reference-candidate-option';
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
  const { root, title, meta } = referenceCandidateOptionVariants();
  const { linkType, page, url } = link;
  const isExternal = linkType === LINK_TYPE.EXTERNAL;

  return (
    <span className={root()}>
      <span className={title()}>{savedLinkTitle(link)}</span>
      <span className={meta()}>
        {t('savedLinkMeta', {
          kind: t(
            `targets.${isExternal ? RICH_TEXT_LINK_TARGET.ADDRESS : RICH_TEXT_LINK_TARGET.PAGE}`,
          ),
          destination:
            (isExternal ? url : (page?.address ?? page?.title)) ?? '',
        })}
      </span>
    </span>
  );
};
