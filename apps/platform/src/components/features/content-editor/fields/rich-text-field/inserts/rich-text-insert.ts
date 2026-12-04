import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ComponentType, ReactNode } from 'react';

export type TRichTextInsertFormProps = {
  member: PortableTextObject;
  firstFieldId: string;
  renderField: (fieldName: string) => ReactNode;
  setField: (fieldName: string, value: unknown) => void;
};

export type TRichTextInsertChooserProps = {
  onChoose: (fields: Record<string, unknown>) => void;
  onClose: () => void;
};

export type TRichTextInsertPreviewProps = {
  member: PortableTextObject;
  isReadOnly: boolean;
  onChange: (member: TMaybeUndefined<Record<string, unknown>>) => void;
};

export type TRichTextInsert = {
  type: string;
  icon: TRegisteredIconName;
  hintValues?: Record<string, number>;
  build: () => { _type: string };
  summary: (
    member: PortableTextObject,
    t: TLooseTranslator,
    tModel: TLooseTranslator,
  ) => string;
  failureOf?: (
    member: PortableTextObject,
    t: TLooseTranslator,
  ) => TMaybeUndefined<string>;
  Form?: ComponentType<TRichTextInsertFormProps>;
  Chooser?: ComponentType<TRichTextInsertChooserProps>;
  Preview?: ComponentType<TRichTextInsertPreviewProps>;
};

export const richTextInsertCopyKey = {
  name: (type: string) => `kinds.${type}.name`,
  hint: (type: string) => `kinds.${type}.hint`,
  summary: (type: string) => `kinds.${type}.summary`,
};
