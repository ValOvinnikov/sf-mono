import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { PortableTextObject } from '@portabletext/editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { useTranslations } from 'next-intl';
import type { ComponentType, ReactNode } from 'react';

type TInsertTranslate = ReturnType<typeof useTranslations>;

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
  onChange: (member: TMaybeUndefined<Record<string, unknown>>) => void;
};

export type TRichTextInsert = {
  type: string;
  icon: TRegisteredIconName;
  build: () => { _type: string };
  summary: (
    member: PortableTextObject,
    t: TInsertTranslate,
    tModel: TInsertTranslate,
  ) => string;
  failureOf?: (
    member: PortableTextObject,
    t: TInsertTranslate,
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
