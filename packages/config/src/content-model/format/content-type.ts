import type {
  CONTENT_TYPE_KIND,
  TContentModuleKind,
  TDocumentKind,
  TFieldGroup,
} from '@shinefold/config/constants';

import type { TFieldset, TNamedField } from './field-types';
import type { TLookupRule } from './rule';

type TPreview = { title?: string; media?: string };

type TTypeWithFields = {
  name: string;
  fields: readonly TNamedField[];
  groups?: readonly TFieldGroup[];
  fieldsets?: readonly TFieldset[];
  preview?: TPreview;
};

export type TDocumentType = TTypeWithFields & {
  kind: typeof CONTENT_TYPE_KIND.DOCUMENT;
  documentKind: TDocumentKind;
  moduleKind?: TContentModuleKind;
  rules?: readonly TLookupRule[];
};

export type TObjectType = TTypeWithFields & {
  kind: typeof CONTENT_TYPE_KIND.OBJECT;
};

export type TRichTextType = {
  name: string;
  kind: typeof CONTENT_TYPE_KIND.RICH_TEXT;
  styles: readonly string[];
  lists: readonly string[];
  decorators: readonly string[];
  annotations: readonly string[];
  embeds: readonly string[];
  isOneLine?: boolean;
  maxBlocks?: number;
};

export type TContentType = TDocumentType | TObjectType | TRichTextType;

export const contentType = <const TType extends TContentType>(
  description: TType,
): TType => description;
