import type { TContentFieldAssist } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-assist-context';
import type { TContentFieldCopy } from '@platform/components/features/content-editor/content-document-form/use-content-field-copy';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TContentPath, TField } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ReactNode } from 'react';

type TFieldKindAccess = {
  isReadOnly: boolean;
  lockReason: TMaybeUndefined<string>;
  describedBy: TMaybeUndefined<string>;
  lang?: TLocaleBcp47Tag;
};

export type TFieldKindProps = {
  path: TContentPath;
  field: TField;
  value: unknown;
  onChange: (value: unknown) => void;
  copy: TContentFieldCopy;
  access: TFieldKindAccess;
  dependentFields?: ReactNode;
  assist?: TContentFieldAssist;
};
