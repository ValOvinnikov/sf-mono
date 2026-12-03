'use client';

import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import {
  isReferenceField,
  toReferenceSource,
  toReferenceValue,
} from '@platform/components/features/content-editor/content-document-form/field-kinds/reference-value';
import { ReferenceField } from '@platform/components/features/content-editor/fields/reference-field';
import { isContentFieldRequired } from '@platform/utils/content-field-required/content-field-required';
import { readReferenceId } from '@platform/utils/reference-id/reference-id';

export const ReferenceKind = ({
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) =>
  isReferenceField(field) && (
    <ReferenceField
      source={toReferenceSource([field])}
      chosenId={readReferenceId(value)}
      isRequired={isContentFieldRequired(field)}
      onChoose={(candidate) =>
        onChange(candidate ? toReferenceValue(candidate.id, field) : undefined)
      }
      copy={copy}
      access={access}
    />
  );
