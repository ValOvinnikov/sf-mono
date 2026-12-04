'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import {
  RICH_TEXT_LINK_HEALTH,
  RICH_TEXT_LINK_TEST_ID,
} from '@platform/constants/rich-text-link';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import type { AnnotationRenderProps } from '@portabletext/editor';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { richTextLinkAnnotationVariants } from './rich-text-link-annotation-variants';
import { useLinkCardTrigger } from './use-link-card-trigger';

export const RichTextLinkAnnotation = (props: AnnotationRenderProps) => {
  const { annotation, children } = props;
  const t = useTranslations('contentEditor.richText.link');
  const { healthOf } = useRichTextLinks();
  const cardTrigger = useLinkCardTrigger(props);
  const isBroken =
    annotation._type === PORTABLE_TEXT_BLOCK_TYPE.LINK_REF &&
    healthOf(readReferenceId(annotation.link)) !== RICH_TEXT_LINK_HEALTH.LIVE;
  const description = isBroken ? t('destinationDeleted') : undefined;
  const { root, description: descriptionText } = richTextLinkAnnotationVariants(
    { isBroken },
  );

  return (
    <span
      {...cardTrigger}
      className={root()}
      data-testid={RICH_TEXT_LINK_TEST_ID}
    >
      {children}
      {description && (
        <span contentEditable={false} className={descriptionText()}>
          {description}
        </span>
      )}
    </span>
  );
};
