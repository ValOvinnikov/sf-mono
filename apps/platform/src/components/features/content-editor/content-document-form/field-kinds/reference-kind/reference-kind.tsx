'use client';

import { useContentFieldAssist } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-assist-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { ReferenceField } from '@platform/components/features/content-editor/fields/reference-field';
import { isContentFieldRequired } from '@platform/utils/content-field-required/content-field-required';
import {
  readReferenceId,
  isReferenceField,
  toReferenceSource,
  toReferenceValue,
} from '@platform/utils/reference-value/reference-value';

export const ReferenceKind = ({
  path,
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const assist = useContentFieldAssist(path);

  return (
    isReferenceField(field) && (
      <ReferenceField
        source={toReferenceSource([field])}
        chosenId={readReferenceId(value)}
        isRequired={isContentFieldRequired(field)}
        onChoose={(candidate) =>
          onChange(
            candidate ? toReferenceValue(candidate.id, field) : undefined,
          )
        }
        copy={copy}
        access={access}
        assist={assist}
      />
    )
  );
};
