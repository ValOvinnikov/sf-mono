'use client';

import { useTranslations } from 'next-intl';

import { richTextInsertCopyKey } from './rich-text-insert';

export const useRichTextInsertName = () => {
  const t = useTranslations('contentEditor.richText.insert');

  return (type: string) => t(richTextInsertCopyKey.name(type));
};
