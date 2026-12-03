import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { useTranslations } from 'next-intl';
import type { ComponentType } from 'react';

export type TRichTextInsertMember = {
  _type: string;
  _key: string;
  [field: string]: unknown;
};

type TInsertTranslate = ReturnType<typeof useTranslations>;

export type TRichTextInsertFormProps = {
  member: TRichTextInsertMember;
  path: TContentPath;
  firstFieldId: string;
  onChange: (props: Record<string, unknown>) => void;
};

export type TRichTextInsert = {
  type: string;
  icon: TRegisteredIconName;
  build: () => { _type: string };
  summary: (member: TRichTextInsertMember, t: TInsertTranslate) => string;
  failureOf?: (
    member: TRichTextInsertMember,
    t: TInsertTranslate,
  ) => TMaybeUndefined<string>;
  Form?: ComponentType<TRichTextInsertFormProps>;
};

export const richTextInsertCopyKey = {
  name: (type: string) => `kinds.${type}.name`,
  hint: (type: string) => `kinds.${type}.hint`,
  summary: (type: string) => `kinds.${type}.summary`,
};
