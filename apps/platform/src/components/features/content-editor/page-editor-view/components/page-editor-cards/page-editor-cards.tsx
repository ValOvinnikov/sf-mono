'use client';

import {
  ContentDocumentCard,
  ContentDocumentForm,
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { contentTypeFields } from '@platform/utils/content-type-fields/content-type-fields';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import {
  HEADING_BLOCK_HEADING_FIELD,
  LANDING_SECTION_SETTINGS,
  MODULES_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SEO_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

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
  templateSections: ReactNode;
  hasTemplateHero: boolean;
};

export const PageEditorCards = ({
  guideCard,
  templateSections,
  hasTemplateHero,
}: TPageEditorCardsProps) => {
  const t = useTranslations('pageEditor');
  const { document } = useContentDocumentForm();
  const fieldNames = contentTypeFields(document._type).map(({ name }) => name);

  if (!fieldNames.includes(MODULES_FIELD)) {
    return <ContentDocumentForm />;
  }

  const sections = readReferenceMembers(document[MODULES_FIELD]);

  return (
    <div className={pageEditorCardsVariants()}>
      <ContentDocumentCard
        title={t('pageCard')}
        fieldNames={fieldNames.filter(
          (name) => !FIELDS_OUTSIDE_PAGE_CARD.includes(name),
        )}
        notes={{
          [TITLE_FIELD]: t('titleHint'),
          ...(hasTemplateHero && {
            [HEADING_BLOCK_HEADING_FIELD]: t('headingCoveredByHero'),
          }),
        }}
      />
      {guideCard}
      {templateSections}
      <Card>
        <Card.Header
          title={t('sections')}
          supportingText={t('sectionsOptional')}
          actions={
            <Text variant="meta" as="span">
              {t('sectionCount', { count: sections.length })}
            </Text>
          }
        />
        <Card.Body>
          {!hasLength(sections) && (
            <Text variant="meta">{t('noSections')}</Text>
          )}
          <ContentField path={[MODULES_FIELD]} />
        </Card.Body>
      </Card>
      <ContentDocumentCard
        title={t('searchAndSharing')}
        fieldNames={[SEO_FIELD]}
        isCollapsible={true}
      />
    </div>
  );
};
