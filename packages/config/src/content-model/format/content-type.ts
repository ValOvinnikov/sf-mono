import type {
  CONTENT_TYPE_KIND,
  TContentModuleKind,
  TDocumentKind,
  TFieldGroup,
} from '@shinefold/config/constants';

import type { TFieldset, TNamedField, TRichTextShape } from './field-types';
import type { TBuiltInRule, TContentRuleDescription } from './rule';

type TPreview = { title?: string; media?: string };

export type TTypeRule = Exclude<TContentRuleDescription, TBuiltInRule>;

type TTypeWithFields = {
  name: string;
  fields: readonly TNamedField[];
  groups?: readonly TFieldGroup[];
  fieldsets?: readonly TFieldset[];
  preview?: TPreview;
  rules?: readonly TTypeRule[];
};

export type TDocumentType = TTypeWithFields & {
  kind: typeof CONTENT_TYPE_KIND.DOCUMENT;
  documentKind: TDocumentKind;
  moduleKind?: TContentModuleKind;
};

export type TObjectType = TTypeWithFields & {
  kind: typeof CONTENT_TYPE_KIND.OBJECT;
  isImage?: boolean;
};

export type TRichTextType = TRichTextShape & {
  name: string;
  kind: typeof CONTENT_TYPE_KIND.RICH_TEXT;
};

export type TContentType = TDocumentType | TObjectType | TRichTextType;

export const contentType = <const TType extends TContentType>(
  description: TType,
): TType => description;
