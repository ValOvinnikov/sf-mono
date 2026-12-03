import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { toFormFieldProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/form-field-props';
import { readReferenceId } from '@platform/components/features/content-editor/content-document-form/field-kinds/reference-value';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { useContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import { AddressField } from '@platform/components/features/content-editor/fields/address-field';
import { pageAddress } from '@platform/utils/page-address/page-address';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  LANDING_PARENT_FIELD,
  readObject,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';

const toStoredSlug = (current: string) =>
  hasLength(current) ? { _type: 'slug', current } : undefined;

export const SlugField = ({
  field,
  value,
  onChange,
  copy,
  access,
}: TFieldKindProps) => {
  const {
    document,
    site: { address, pageAddresses },
  } = useContentDocumentForm();
  const parentId = readReferenceId(document[LANDING_PARENT_FIELD]);
  const parentAddress = parentId && pageAddresses?.[parentId];
  const slugField = field.kind === FIELD_KIND.SLUG ? field : undefined;
  const sourceState = useContentField(
    slugField?.source ? [slugField.source] : [],
  );
  const sourceCopy = useContentFieldCopy(sourceState);

  return (
    <AddressField
      formField={toFormFieldProps(copy, access)}
      slug={readText(readObject(value).current)}
      onChange={(slug) => onChange(toStoredSlug(slug))}
      toFullAddress={(slug) =>
        pageAddress(address, slugField?.urlPreview, slug, parentAddress)
      }
      source={
        sourceState &&
        sourceCopy && {
          name: sourceCopy.label,
          text: readText(sourceState.value),
        }
      }
      isReadOnly={access.isReadOnly}
    />
  );
};
