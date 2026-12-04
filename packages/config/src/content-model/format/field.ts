import { isString, isUndefined } from '@shinefold/utils/primitives';

import { FIELD_KIND } from '@shinefold/config/constants';

import { FIELD_BRAND_MARK } from './field-brand';
import type {
  TFieldOf,
  TFieldOptionsByKind,
  TLocalizableField,
  TNamedField,
  TOptionConst,
  TStringOptions,
} from './field-types';

type TOptionalKind = Exclude<
  keyof TFieldOptionsByKind,
  | typeof FIELD_KIND.STRING
  | typeof FIELD_KIND.REFERENCE
  | typeof FIELD_KIND.ARRAY
  | typeof FIELD_KIND.OBJECT
  | typeof FIELD_KIND.NAMED
  | typeof FIELD_KIND.RICH_TEXT
  | typeof FIELD_KIND.LOCALIZED
>;

type TRequiredKind = Exclude<keyof TFieldOptionsByKind, TOptionalKind>;

type TNamed<TShape> = TShape & { name: string };

function withOptionalOptions<TKind extends TOptionalKind>(kind: TKind) {
  function create(): TFieldOf<TKind>;
  function create(
    name: string,
    options?: TFieldOptionsByKind[TKind],
  ): TNamed<TFieldOf<TKind>>;
  function create(
    name?: string,
    options?: TFieldOptionsByKind[TKind],
  ): TFieldOf<TKind> {
    return Object.assign({ kind, name, ...FIELD_BRAND_MARK }, options);
  }

  return create;
}

function withRequiredOptions<TKind extends TRequiredKind>(kind: TKind) {
  function create(options: TFieldOptionsByKind[TKind]): TFieldOf<TKind>;
  function create(
    name: string,
    options: TFieldOptionsByKind[TKind],
  ): TNamed<TFieldOf<TKind>>;
  function create(
    nameOrOptions: string | TFieldOptionsByKind[TKind],
    options?: TFieldOptionsByKind[TKind],
  ): TFieldOf<TKind> {
    return isString(nameOrOptions)
      ? Object.assign(
          { kind, name: nameOrOptions, ...FIELD_BRAND_MARK },
          options,
        )
      : Object.assign({ kind, ...FIELD_BRAND_MARK }, nameOrOptions);
  }

  return create;
}

function string(): TFieldOf<typeof FIELD_KIND.STRING>;
function string<const TOptions extends TOptionConst>(
  options: TStringOptions<TOptions>,
): TFieldOf<typeof FIELD_KIND.STRING>;
function string<const TOptions extends TOptionConst>(
  name: string,
  options?: TStringOptions<TOptions>,
): TNamed<TFieldOf<typeof FIELD_KIND.STRING>>;
function string(
  nameOrOptions?: string | TStringOptions<TOptionConst>,
  options?: TStringOptions<TOptionConst>,
): TFieldOf<typeof FIELD_KIND.STRING> {
  return isString(nameOrOptions) || isUndefined(nameOrOptions)
    ? {
        kind: FIELD_KIND.STRING,
        name: nameOrOptions,
        ...FIELD_BRAND_MARK,
        ...options,
      }
    : { kind: FIELD_KIND.STRING, ...FIELD_BRAND_MARK, ...nameOrOptions };
}

export const field = {
  string,
  text: withOptionalOptions(FIELD_KIND.TEXT),
  number: withOptionalOptions(FIELD_KIND.NUMBER),
  boolean: withOptionalOptions(FIELD_KIND.BOOLEAN),
  slug: withOptionalOptions(FIELD_KIND.SLUG),
  url: withOptionalOptions(FIELD_KIND.URL),
  datetime: withOptionalOptions(FIELD_KIND.DATETIME),
  image: withOptionalOptions(FIELD_KIND.IMAGE),
  code: withOptionalOptions(FIELD_KIND.CODE),
  reference: withRequiredOptions(FIELD_KIND.REFERENCE),
  array: withRequiredOptions(FIELD_KIND.ARRAY),
  object: withRequiredOptions(FIELD_KIND.OBJECT),
  richText: withRequiredOptions(FIELD_KIND.RICH_TEXT),
  named: (
    type: string,
    options?: Omit<TFieldOptionsByKind[typeof FIELD_KIND.NAMED], 'type'> & {
      name?: string;
    },
  ): TNamedField => ({
    kind: FIELD_KIND.NAMED,
    name: type,
    type,
    ...FIELD_BRAND_MARK,
    ...options,
  }),
  localized: (
    name: string,
    of: TLocalizableField,
    options?: Omit<TFieldOptionsByKind[typeof FIELD_KIND.LOCALIZED], 'of'>,
  ): TNamedField => ({
    kind: FIELD_KIND.LOCALIZED,
    name,
    of,
    ...FIELD_BRAND_MARK,
    ...options,
  }),
};
