'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { AddressField } from '@platform/components/features/content-editor/fields/address-field';
import { pageAddress } from '@platform/utils/page-address/page-address';
import { FIELD_KIND } from '@shinefold/config/constants';
import { readObject } from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';

import { useSlugSource } from './use-slug-source';

const toStoredSlug = (current: string) =>
  hasLength(current) ? { _type: 'slug', current } : undefined;

export const SlugField = ({
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const { siteAddress } = useContentDocumentForm();
  const slugField = field.kind === FIELD_KIND.SLUG ? field : undefined;
  const sourceCopy = useSlugSource(slugField?.source);

  return (
    <AddressField
      formField={toFormFieldProps(copy, access)}
      slug={readText(readObject(value).current)}
      onChange={(slug) => onChange(toStoredSlug(slug))}
      toFullAddress={(slug) =>
        pageAddress(siteAddress, slugField?.urlPreview, slug)
      }
      source={sourceCopy}
      isReadOnly={access.isReadOnly}
    />
  );
};
