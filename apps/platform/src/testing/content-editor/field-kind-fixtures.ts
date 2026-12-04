import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';

export const MOCK_FIELD_KIND_ACCESS: TFieldKindProps['access'] = {
  isReadOnly: false,
  lockReason: undefined,
  describedBy: undefined,
};

export const mockFieldKindCopy = (
  copy: Pick<TContentFieldCopy, 'label'> & Partial<TContentFieldCopy>,
): TContentFieldCopy => ({
  hint: undefined,
  error: undefined,
  warning: undefined,
  optionName: String,
  ...copy,
});
