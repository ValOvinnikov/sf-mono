import type {
  FIELD_KIND,
  TFieldDisplay,
  TFieldGroup,
  TReferenceFilter,
} from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

import type {
  TContentValue,
  TFieldCondition,
  TFieldDefault,
} from './content-model-context';
import type { TFieldBrand } from './field-brand';
import type { TContentRuleDescription } from './rule';

export type TOptionConst = Readonly<Record<string, string>>;

export type TRichTextShape = {
  styles: readonly string[];
  lists: readonly string[];
  decorators: readonly string[];
  annotations: readonly string[];
  embeds: readonly string[];
  isOneLine?: boolean;
  maxBlocks?: number;
};

export type TFieldset = {
  name: string;
  isCollapsed?: boolean;
  isHidden?: TFieldCondition;
};

export type TFieldBase<TValue> = {
  group?: TFieldGroup;
  fieldset?: string;
  isHidden?: TFieldCondition;
  isReadOnly?: TFieldCondition;
  default?: TFieldDefault<TValue>;
  rules?: readonly TContentRuleDescription[];
  isCopiedToTranslation?: false;
};

export type TStringOptions<TOptions extends TOptionConst> = TFieldBase<
  TValueOf<TOptions>
> &
  (
    | { options: TOptions; display: TFieldDisplay }
    | { options?: never; display?: never }
  );

export type TFieldOptionsByKind = {
  [FIELD_KIND.STRING]: TStringOptions<TOptionConst>;
  [FIELD_KIND.TEXT]: TFieldBase<string> & { rows?: number };
  [FIELD_KIND.NUMBER]: TFieldBase<number>;
  [FIELD_KIND.BOOLEAN]: TFieldBase<boolean>;
  [FIELD_KIND.SLUG]: TFieldBase<never> & {
    source?: string;
    urlPreview?: string;
  };
  [FIELD_KIND.URL]: TFieldBase<string> & { schemes?: readonly string[] };
  [FIELD_KIND.DATETIME]: TFieldBase<string>;
  [FIELD_KIND.REFERENCE]: TFieldBase<never> & {
    to: readonly string[];
    filter?: TReferenceFilter;
    canCreate?: boolean;
    isWeak?: boolean;
  };
  [FIELD_KIND.ARRAY]: TFieldBase<readonly TContentValue[]> & {
    of: readonly TField[];
  };
  [FIELD_KIND.OBJECT]: TFieldBase<TContentValue> & {
    fields: readonly TNamedField[];
    fieldsets?: readonly TFieldset[];
    isCollapsed?: boolean;
  };
  [FIELD_KIND.NAMED]: TFieldBase<TContentValue> & { type: string };
  [FIELD_KIND.IMAGE]: TFieldBase<never> & { fields?: readonly TNamedField[] };
  [FIELD_KIND.CODE]: TFieldBase<never>;
  [FIELD_KIND.RICH_TEXT]: TFieldBase<never> &
    ({ type: string } | { of: TRichTextShape });
  [FIELD_KIND.LOCALIZED]: TFieldBase<never> & { of: TLocalizableField };
};

export type TFieldOf<TKind extends keyof TFieldOptionsByKind> = {
  kind: TKind;
  name?: string;
} & TFieldOptionsByKind[TKind] &
  TFieldBrand;

export type TField = {
  [TKind in keyof TFieldOptionsByKind]: TFieldOf<TKind>;
}[keyof TFieldOptionsByKind];

export type TNamedField = TField & { name: string };

export type TLocalizableField = Extract<
  TField,
  {
    kind:
      | typeof FIELD_KIND.STRING
      | typeof FIELD_KIND.TEXT
      | typeof FIELD_KIND.RICH_TEXT
      | typeof FIELD_KIND.REFERENCE;
  }
>;
