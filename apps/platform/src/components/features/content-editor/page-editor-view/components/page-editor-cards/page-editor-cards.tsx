'use client';

import {
  ContentDocumentCard,
  ContentDocumentForm,
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import {
  findContentType,
  LANDING_SECTION_SETTINGS,
  MODULES_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SEO_FIELD,
  TEMPLATE_FIELD,
} from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { pageEditorCardsVariants } from './page-editor-cards-variants';

const FIELDS_OUTSIDE_DETAILS: readonly string[] = [
  TEMPLATE_FIELD,
  MODULES_FIELD,
  SEO_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  ...LANDING_SECTION_SETTINGS.map(({ field }) => field),
];

type TPageEditorCardsProps = {
  guideCard?: ReactNode;
  templateSections: ReactNode;
};

export const PageEditorCards = ({
  guideCard,
  templateSections,
}: TPageEditorCardsProps) => {
  const t = useTranslations('pageEditor');
  const { document } = useContentDocumentForm();
  const type = findContentType(document._type);
  const fieldNames =
    type && 'fields' in type ? type.fields.map(({ name }) => name) : [];

  if (!fieldNames.includes(MODULES_FIELD)) {
    return <ContentDocumentForm />;
  }

  return (
    <div className={pageEditorCardsVariants()}>
      {guideCard}
      {templateSections}
      <Card>
        <Card.Header
          title={t('sections')}
          actions={
            <Text variant="meta" as="span">
              {t('sectionCount', {
                count: readReferenceMembers(document[MODULES_FIELD]).length,
              })}
            </Text>
          }
        />
        <Card.Body>
          <ContentField path={[MODULES_FIELD]} />
        </Card.Body>
      </Card>
      <ContentDocumentCard
        title={t('details')}
        fieldNames={fieldNames.filter(
          (name) => !FIELDS_OUTSIDE_DETAILS.includes(name),
        )}
        isCollapsible={true}
      />
      <ContentDocumentCard
        title={t('searchAndSharing')}
        fieldNames={[SEO_FIELD]}
        isCollapsible={true}
      />
    </div>
  );
};
