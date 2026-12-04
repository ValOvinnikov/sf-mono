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

export type TRichTextInsert = {
  type: string;
  icon: TRegisteredIconName;
  hintValues?: Record<string, number>;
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
};

export const richTextInsertCopyKey = {
  name: (type: string) => `kinds.${type}.name`,
  hint: (type: string) => `kinds.${type}.hint`,
  summary: (type: string) => `kinds.${type}.summary`,
};
