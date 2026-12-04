'use client';

import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { ImageField } from '@platform/components/features/content-editor/fields/image-field';
import { isContentFieldRequired } from '@platform/utils/content-field-required/content-field-required';
import {
  IMAGE_ALT_FIELD,
  imageAltField,
} from '@platform/utils/image-field-value/image-field-value';

export const ImageKind = ({
  field,
  value,
  onChange,
  copy,
  access,
  path,
}: TFieldKindProps) => (
  <ImageField
    field={field}
    value={value}
    onChange={onChange}
    copy={copy}
    access={access}
    isRequired={isContentFieldRequired(field)}
    altText={
      imageAltField(field) && <ContentField path={[...path, IMAGE_ALT_FIELD]} />
    }
  />
);
