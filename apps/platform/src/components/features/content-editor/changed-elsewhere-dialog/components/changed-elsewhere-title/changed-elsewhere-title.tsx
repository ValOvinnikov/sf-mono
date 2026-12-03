'use client';

import { contentSectionOfType } from '@platform/utils/content-editor-section/content-editor-section';
import type { TReasonValues } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

export type TChangedElsewhereTitleProps = {
  typeName: string;
  lastSave: TReasonValues;
};

export const ChangedElsewhereTitle = ({
  typeName,
  lastSave: { savedBy, savedAt },
}: TChangedElsewhereTitleProps) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const format = useFormatter();
  const [openedAt] = useState(Date.now);
  const values = {
    thing: t(`things.${contentSectionOfType(typeName) ?? 'other'}`),
    time: format.relativeTime(new Date(savedAt ?? openedAt), openedAt),
  };

  return isString(savedBy)
    ? t('savedBy', { ...values, name: savedBy })
    : t('savedBySomeone', values);
};
