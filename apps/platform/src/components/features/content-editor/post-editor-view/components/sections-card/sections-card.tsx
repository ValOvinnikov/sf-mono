'use client';

import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { ModuleSectionsCard } from '@platform/components/features/content-editor/module-sections-card';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

type TSectionsCardProps = {
  templateSections: ReactNode;
};

export const SectionsCard = ({ templateSections }: TSectionsCardProps) => {
  const t = useTranslations('contentModel');
  const copyKey = useContentField([MODULES_FIELD])?.at.copyKey ?? '';

  return (
    <>
      {templateSections}
      <ModuleSectionsCard title={t(contentModelCopy.label(copyKey))} />
    </>
  );
};
