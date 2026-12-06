'use client';

import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { pageTemplateName } from '@platform/utils/page-template-name/page-template-name';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

export type TFollowedPageTitle = {
  initial: TMaybeUndefined<string>;
  current: TMaybeUndefined<string>;
};

export const useFollowPageTitle = (
  { initial, current }: TFollowedPageTitle,
  isOnlyThisPage: boolean,
) => {
  const t = useTranslations('templateList.pageTemplateName');
  const titleField = useContentField([TITLE_FIELD]);
  const followed = useRef(initial);

  useEffect(() => {
    const previous = followed.current;
    if (previous === current) return;

    followed.current = current;
    if (
      isOnlyThisPage &&
      titleField &&
      !titleField.isReadOnly &&
      titleField.value === pageTemplateName(t, previous)
    ) {
      titleField.setValue(pageTemplateName(t, current));
    }
  }, [current, isOnlyThisPage, titleField, t]);
};
