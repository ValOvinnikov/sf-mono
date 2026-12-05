'use client';

import {
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

type TModuleSectionsCardProps = {
  title: string;
};

export const ModuleSectionsCard = ({ title }: TModuleSectionsCardProps) => {
  const t = useTranslations('moduleSectionsCard');
  const { document } = useContentDocumentForm();
  const sections = readReferenceMembers(document[MODULES_FIELD]);

  return (
    <Card>
      <Card.Header
        title={title}
        actions={
          <Text variant="meta" as="span">
            {t('sectionCount', { count: sections.length })}
          </Text>
        }
      />
      <Card.Body>
        <ContentField path={[MODULES_FIELD]} />
      </Card.Body>
    </Card>
  );
};
