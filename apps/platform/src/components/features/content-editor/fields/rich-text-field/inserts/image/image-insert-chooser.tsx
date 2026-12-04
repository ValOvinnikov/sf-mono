'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TRichTextInsertChooserProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { MediaPicker } from '@platform/components/features/content-editor/media/media-picker';
import { chooseImageValue } from '@platform/utils/image-field-value/image-field-value';

import { BODY_IMAGE_FIELD } from './body-image-field';

export const ImageInsertChooser = ({
  onChoose,
  onClose,
}: TRichTextInsertChooserProps) => {
  const { context } = useContentDocumentForm();

  return (
    <MediaPicker
      isOpen={true}
      onClose={onClose}
      onChoose={(image) =>
        onChoose(chooseImageValue(undefined, BODY_IMAGE_FIELD, image, context))
      }
      finalFocus={false}
    />
  );
};
