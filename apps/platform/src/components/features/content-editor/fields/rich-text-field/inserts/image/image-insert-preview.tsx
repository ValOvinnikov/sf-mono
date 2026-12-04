'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ImageField } from '@platform/components/features/content-editor/fields/image-field';
import type { TRichTextInsertPreviewProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { Text } from '@platform/components/shared/text';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { readObject } from '@shinefold/config/content-model';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { BODY_IMAGE_FIELD, readBodyImageAlt } from './body-image-field';
import { IMAGE_INSERT_COPY_KEY } from './image-insert-copy';

export const ImageInsertPreview = ({
  member,
  isReadOnly,
  onChange,
}: TRichTextInsertPreviewProps) => {
  const t = useTranslations('contentEditor.richText.insert');
  const tModel = useTranslations('contentModel');
  const { readOnlyNoticeId } = useContentDocumentForm();
  const alt = readBodyImageAlt(member);

  return (
    <ImageField
      field={BODY_IMAGE_FIELD}
      value={member}
      onChange={(next) =>
        onChange(isUndefined(next) ? undefined : readObject(next))
      }
      copy={{
        label: tModel(
          contentModelCopy.typeTitle(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE),
        ),
        isLabelHidden: true,
        hint: undefined,
        error: undefined,
        warning: undefined,
        optionName: (value) => value,
      }}
      access={{
        isReadOnly,
        lockReason: undefined,
        describedBy: readOnlyNoticeId,
      }}
      isRequired={true}
      altText={
        alt && (
          <Text variant="meta">
            {t(IMAGE_INSERT_COPY_KEY.ALT_TEXT, { alt })}
          </Text>
        )
      }
    />
  );
};
