import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';
import type { PortableTextObject } from '@portabletext/editor';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ComponentType } from 'react';

export type TRichTextInsertFormProps = {
  member: PortableTextObject;
  path: TContentPath;
  firstFieldId: string;
  onChange: (props: Record<string, unknown>) => void;
};

export type TRichTextInsert = {
  type: string;
  icon: TRegisteredIconName;
  build: () => { _type: string };
  summary: (member: PortableTextObject, t: TLooseTranslator) => string;
  failureOf?: (
    member: PortableTextObject,
    t: TLooseTranslator,
  ) => TMaybeUndefined<string>;
  Form?: ComponentType<TRichTextInsertFormProps>;
};

export const richTextInsertCopyKey = {
  name: (type: string) => `kinds.${type}.name`,
  hint: (type: string) => `kinds.${type}.hint`,
  summary: (type: string) => `insert.kinds.${type}.summary`,
};
