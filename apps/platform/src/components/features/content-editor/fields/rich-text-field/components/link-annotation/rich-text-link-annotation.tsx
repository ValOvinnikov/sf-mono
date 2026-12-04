'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import {
  RICH_TEXT_LINK_HEALTH,
  RICH_TEXT_LINK_TEST_ID,
} from '@platform/constants/rich-text-link';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { type AnnotationRenderProps, useEditor } from '@portabletext/editor';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

import { richTextLinkAnnotationVariants } from './rich-text-link-annotation-variants';

export const RichTextLinkAnnotation = ({
  annotation,
  children,
  path,
  readOnly,
}: AnnotationRenderProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const editor = useEditor();
  const { healthOf, openDialog } = useRichTextLinks();
  const isBroken =
    annotation._type === PORTABLE_TEXT_BLOCK_TYPE.LINK_REF &&
    healthOf(readReferenceId(annotation.link)) !== RICH_TEXT_LINK_HEALTH.LIVE;
  const description = isBroken ? t('destinationDeleted') : undefined;

  const editLink = () => {
    const caret = { path, offset: 0 };
    openDialog({
      editor,
      clickedTarget: {
        selection: { anchor: caret, focus: caret },
        blockPath: path.slice(0, -2),
        annotation,
      },
    });
  };

  return (
    <span
      title={description}
      onClick={readOnly ? undefined : editLink}
      className={richTextLinkAnnotationVariants({ isBroken })}
      data-testid={RICH_TEXT_LINK_TEST_ID}
    >
      {children}
      {description && (
        <span contentEditable={false} className="sr-only">
          {description}
        </span>
      )}
    </span>
  );
};
