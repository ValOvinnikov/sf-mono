'use client';

import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

export const useFollowPageTitle = (
  pageTitle: TMaybeUndefined<string>,
  isOnlyThisPage: boolean,
) => {
  const t = useTranslations('templateList.pageTemplateName');
  const titleField = useContentField([TITLE_FIELD]);
  const followed = useRef(pageTitle);

  useEffect(() => {
    const previous = followed.current;
    if (previous === pageTitle) return;

    followed.current = pageTitle;
    const nameFor = (title: TMaybeUndefined<string>) =>
      title ? t('named', { title }) : t('untitled');
    if (
      isOnlyThisPage &&
      titleField &&
      !titleField.isReadOnly &&
      titleField.value === nameFor(previous)
    ) {
      titleField.setValue(nameFor(pageTitle));
    }
  }, [pageTitle, isOnlyThisPage, titleField, t]);
};
