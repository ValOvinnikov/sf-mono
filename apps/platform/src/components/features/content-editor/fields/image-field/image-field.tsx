'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { useEditorImages } from '@platform/components/features/content-editor/media/editor-images-provider';
import { MediaPicker } from '@platform/components/features/content-editor/media/media-picker';
import { FormField } from '@platform/components/shared/form-field';
import { Text } from '@platform/components/shared/text';
import {
  FIELD_IMAGE_STATUS,
  IMAGE_FIELD_DIALOG,
  type TImageFieldDialog,
} from '@platform/constants/media';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import {
  chooseImageValue,
  readImageAltText,
  readImageAssetId,
  readImageHotspot,
  withImageHotspot,
} from '@platform/utils/image-field-value/image-field-value';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { DeletedImageNote } from './components/deleted-image-note';
import { ImageFieldActions } from './components/image-field-actions';
import { ImageFieldThumbnail } from './components/image-field-thumbnail';
import { ImageFocalPointDialog } from './components/image-focal-point-dialog';
import { ImageLoadFailedNote } from './components/image-load-failed-note';
import { imageFieldVariants } from './image-field-variants';
import { useImageFieldFocus } from './use-image-field-focus';

export type TImageFieldProps = Pick<
  TFieldKindProps,
  'field' | 'value' | 'onChange' | 'copy' | 'access'
> & {
  isRequired: boolean;
  altText?: ReactNode;
};

export const ImageField = ({
  field,
  value,
  onChange,
  copy,
  access,
  isRequired,
  altText,
}: TImageFieldProps) => {
  const t = useTranslations('contentEditor.imageField');
  const locale = useLocale();
  const { context, language } = useContentDocumentForm();
  const { imageOf, retryLookup } = useEditorImages();
  const { chooseRef, focusChooseNext, pickerFinalFocus } = useImageFieldFocus();
  const latest = useRef({ value, onChange });
  const [dialog, setDialog] = useState<TMaybeUndefined<TImageFieldDialog>>();
  const assetId = readImageAssetId(value);
  const imageState = assetId ? imageOf(assetId) : undefined;
  const image =
    imageState?.status === FIELD_IMAGE_STATUS.FOUND
      ? imageState.image
      : undefined;
  const ownPoint = readImageHotspot(value);
  const canEdit = !access.isReadOnly && !access.lockReason;
  const { label } = copy;
  const { body, details, facts, filename } = imageFieldVariants();

  useEffect(() => {
    latest.current = { value, onChange };
  });

  const closeDialog = () => setDialog(undefined);
  const openPicker = () => setDialog(IMAGE_FIELD_DIALOG.PICKER);
  const remove = () => {
    onChange(undefined);
    focusChooseNext();
  };
  const choose = (chosen: TMediaTile) => {
    const { value: current, onChange: change } = latest.current;
    change(chooseImageValue(current, field, chosen, context));
  };

  return (
    <FormField {...toFormFieldProps(copy, access, true)}>
      {imageState?.status === FIELD_IMAGE_STATUS.DELETED ? (
        <DeletedImageNote
          label={label}
          canEdit={canEdit}
          onChoose={openPicker}
          onRemove={remove}
        />
      ) : (
        <div className={body()}>
          <ImageFieldThumbnail
            image={image}
            focalPoint={ownPoint}
            alt={readImageAltText(value, language)}
          />
          <div className={details()}>
            {image && (
              <span className={facts()}>
                <span className={filename()}>{image.filename}</span>
                <Text variant="meta">
                  {formatByteSize(image.sizeBytes, locale)}
                </Text>
              </span>
            )}
            {!assetId && <Text variant="meta">{t('noImage')}</Text>}
            {imageState?.status === FIELD_IMAGE_STATUS.FAILED && (
              <ImageLoadFailedNote onRetry={retryLookup} />
            )}
            {canEdit && (
              <ImageFieldActions
                label={label}
                hasImage={Boolean(assetId)}
                canFocus={Boolean(image)}
                canRemove={!isRequired}
                chooseRef={chooseRef}
                on={{
                  choose: openPicker,
                  focalPoint: () => setDialog(IMAGE_FIELD_DIALOG.FOCAL_POINT),
                  remove,
                }}
              />
            )}
          </div>
        </div>
      )}
      {assetId && altText}
      {canEdit && (
        <MediaPicker
          isOpen={dialog === IMAGE_FIELD_DIALOG.PICKER}
          onClose={closeDialog}
          onChoose={choose}
          finalFocus={pickerFinalFocus}
        />
      )}
      {image && dialog === IMAGE_FIELD_DIALOG.FOCAL_POINT && (
        <ImageFocalPointDialog
          image={image}
          ownPoint={ownPoint}
          onClose={closeDialog}
          onDone={(point) => onChange(withImageHotspot(value, point))}
        />
      )}
    </FormField>
  );
};
