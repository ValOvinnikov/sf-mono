'use client';

import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { ModuleSectionsCard } from '@platform/components/features/content-editor/module-sections-card';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

export const SectionsCard = () => {
  const t = useTranslations('contentModel');
  const copyKey = useContentField([MODULES_FIELD])?.at.copyKey ?? '';

  return <ModuleSectionsCard title={t(contentModelCopy.label(copyKey))} />;
};
