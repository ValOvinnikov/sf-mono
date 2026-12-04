import 'server-only';

import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { getTranslations } from 'next-intl/server';

export const loadContentTitle = async (
  title: TMaybeUndefined<string>,
  type: string,
): Promise<string> => {
  if (title) return title;

  const [tEditor, tModel] = await Promise.all([
    getTranslations('contentEditor'),
    getTranslations('contentModel'),
  ]);

  return untitledContentTitle(tEditor, tModel, type);
};
