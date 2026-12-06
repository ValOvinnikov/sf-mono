import type { TBlockCard } from '@platform/components/features/content-editor/fields/rich-text-field/components/block-card/use-block-card';
import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ComponentType, ReactNode } from 'react';

export type TRichTextInsertFormProps = {
  firstFieldId: string;
  renderField: (fieldName: string) => ReactNode;
};

export type TRichTextInsertChooserProps = {
  onChoose: (fields: Record<string, unknown>) => void;
  onClose: () => void;
};

export type TRichTextInsertPreviewProps = {
  member: PortableTextObject;
  isReadOnly: boolean;
  form: Pick<TBlockCard, 'formId' | 'isOpen' | 'toggle'>;
  onChange: (member: TMaybeUndefined<Record<string, unknown>>) => void;
  onUpdate: (props: Record<string, unknown>) => void;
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
  toFieldUpdate?: (
    fieldName: string,
    value: unknown,
  ) => Record<string, unknown>;
  Form?: ComponentType<TRichTextInsertFormProps>;
  Chooser?: ComponentType<TRichTextInsertChooserProps>;
  Preview?: ComponentType<TRichTextInsertPreviewProps>;
};

export const richTextInsertCopyKey = {
  name: (type: string) => `kinds.${type}.name`,
  hint: (type: string) => `kinds.${type}.hint`,
  summary: (type: string) => `kinds.${type}.summary`,
};
