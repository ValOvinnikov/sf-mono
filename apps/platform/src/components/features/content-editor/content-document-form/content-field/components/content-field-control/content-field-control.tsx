'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-context';
import { ContentFieldAssistContext } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-assist-context';
import { ContentFieldWriteContext } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-write-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { FIELD_KIND_COMPONENTS } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-registry';
import { LocalizedField } from '@platform/components/features/content-editor/content-document-form/localized-field/localized-field';
import type { TContentFieldState } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { type ReactNode, useContext } from 'react';

type TContentFieldControlProps = {
  path: TContentPath;
  state: TContentFieldState;
  copy: TFieldKindProps['copy'];
  lockReason: TMaybeUndefined<string>;
  dependentFields: TMaybeUndefined<ReactNode>;
};

export const ContentFieldControl = ({
  path,
  state,
  copy,
  lockReason,
  dependentFields,
}: TContentFieldControlProps) => {
  const { readOnlyNoticeId } = useContentDocumentForm();
  const write = useContext(ContentFieldWriteContext);
  const assist = useContext(ContentFieldAssistContext)?.(path);
  const { kind, valueField, value, lang, setValue, isReadOnly } = state;

  if (kind === CONTENT_FIELD_KIND.GROUP) {
    return null;
  }

  const KindComponent = FIELD_KIND_COMPONENTS[kind];
  const control = (
    <KindComponent
      path={path}
      field={valueField}
      value={value}
      onChange={(next) => {
        setValue(next);
        write?.(path, next);
        assist?.onType();
      }}
      copy={copy}
      access={{ isReadOnly, lockReason, describedBy: readOnlyNoticeId, lang }}
      dependentFields={dependentFields}
      assist={assist}
    />
  );

  return lang ? (
    <LocalizedField
      path={path}
      label={copy.label}
      canFocusField={!isReadOnly && !lockReason}
    >
      {control}
    </LocalizedField>
  ) : (
    control
  );
};
