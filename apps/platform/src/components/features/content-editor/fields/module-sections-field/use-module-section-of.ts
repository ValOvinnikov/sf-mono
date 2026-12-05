'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form-context';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useContext } from 'react';

import type { TModuleSection } from './module-section';
import { ModuleSectionUsesContext } from './module-section-uses-context';

type TModuleSectionSource = Pick<TModuleSection, 'key' | 'id' | 'problem'> & {
  type: TMaybeUndefined<string>;
};

export const useModuleSectionOf = () => {
  const t = useTranslations('contentModel');
  const {
    references: { documents },
  } = useContentDocumentForm();
  const uses = useContext(ModuleSectionUsesContext);

  return ({ key, id, type, problem }: TModuleSectionSource): TModuleSection => {
    const kindName = type ? t(contentModelCopy.typeTitle(type)) : '';

    return {
      key,
      id,
      title: documents[id]?.title ?? kindName,
      kindName,
      moduleType: type ? findModuleType(type) : undefined,
      useCount: uses[id] ?? 0,
      problem,
      status: documents[id]?.status,
    };
  };
};
