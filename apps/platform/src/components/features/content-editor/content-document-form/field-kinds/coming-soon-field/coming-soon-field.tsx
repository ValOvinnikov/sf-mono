'use client';

import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { FormField } from '@platform/components/shared/form-field';
import { useTranslations } from 'next-intl';

export const ComingSoonField = ({ copy, access }: TFieldKindProps) => {
  const t = useTranslations('contentDocumentForm');

  return (
    <FormField
      {...toFormFieldProps(
        copy,
        { ...access, lockReason: t('comingSoon') },
        true,
      )}
    >
      {null}
    </FormField>
  );
};
