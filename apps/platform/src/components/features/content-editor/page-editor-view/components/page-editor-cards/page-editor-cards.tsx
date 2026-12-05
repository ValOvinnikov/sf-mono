'use client';

import {
  ContentDocumentCard,
  ContentDocumentForm,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { ModuleSectionsCard } from '@platform/components/features/content-editor/module-sections-card';
import type { TPageTemplates } from '@platform/components/features/content-editor/page-editor-view/page-editor-types';
import { contentTypeFields } from '@platform/utils/content-type-fields/content-type-fields';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import {
  HEADING_BLOCK_HEADING_FIELD,
  LANDING_SECTION_SETTINGS,
  MODULES_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SEO_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { PageTemplateField } from './components/page-template-field/page-template-field';
import { pageEditorCardsVariants } from './page-editor-cards-variants';

const FIELDS_OUTSIDE_PAGE_CARD: readonly string[] = [
  TEMPLATE_FIELD,
  MODULES_FIELD,
  SEO_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  ...LANDING_SECTION_SETTINGS.map(({ field }) => field),
];

type TPageEditorCardsProps = {
  guideCard?: ReactNode;
  templates: TMaybeUndefined<TPageTemplates>;
};

export const PageEditorCards = ({
  guideCard,
  templates,
}: TPageEditorCardsProps) => {
  const t = useTranslations('pageEditor');
  const { document } = useContentDocumentForm();
  const fieldNames = contentTypeFields(document._type).map(({ name }) => name);
  const templateId = readReferenceId(document[TEMPLATE_FIELD]);
  const template = templates?.options.find(({ id }) => id === templateId);

  if (!fieldNames.includes(MODULES_FIELD)) {
    return <ContentDocumentForm />;
  }

  return (
    <div className={pageEditorCardsVariants()}>
      <ContentDocumentCard
        title={t('pageCard')}
        fieldNames={fieldNames.filter(
          (name) => !FIELDS_OUTSIDE_PAGE_CARD.includes(name),
        )}
        notes={{
          [TITLE_FIELD]: t('titleHint'),
          ...(template?.hasHero && {
            [HEADING_BLOCK_HEADING_FIELD]: t('headingCoveredByHero'),
          }),
        }}
      >
        {templates && <PageTemplateField templates={templates} />}
      </ContentDocumentCard>
      {guideCard}
      {template?.sectionsCard}
      <ModuleSectionsCard
        title={t('sections')}
        supportingText={t('sectionsOptional')}
        emptyNote={t('noSections')}
      />
      <ContentDocumentCard
        title={t('searchAndSharing')}
        fieldNames={[SEO_FIELD]}
        isCollapsible={true}
      />
    </div>
  );
};
