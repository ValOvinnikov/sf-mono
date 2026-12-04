'use client';

import {
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { TemplateHeroField } from '@platform/components/features/content-editor/template-editor-view/components/template-hero-field/template-hero-field';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { templateEditorCardsVariants } from './template-editor-cards-variants';

type TTemplateEditorCardsProps = {
  kind: TTemplateKindType;
  useCount: number;
  templateChoice?: ReactNode;
};

export const TemplateEditorCards = ({
  kind,
  useCount,
  templateChoice,
}: TTemplateEditorCardsProps) => {
  const t = useTranslations('templateEditor');
  const copy = useTemplateKindCopy(kind);
  const { document } = useContentDocumentForm();
  const sectionCount = readReferenceMembers(document[MODULES_FIELD]).length;

  return (
    <div className={templateEditorCardsVariants()}>
      <Card>
        <Card.Header
          title={copy.name}
          supportingText={
            kind === 'template_post' ? t('postPlacement') : t('pagePlacement')
          }
          actions={
            <Text variant="meta" as="span">
              {copy.usedBy(useCount)}
            </Text>
          }
        />
        {templateChoice ? <Card.Body>{templateChoice}</Card.Body> : undefined}
      </Card>
      <Card>
        <Card.Header title={t('hero')} />
        <Card.Body>
          <TemplateHeroField kindPlural={copy.kindPlural} />
        </Card.Body>
      </Card>
      <Card>
        <Card.Header
          title={t('sections', {
            kind: copy.kind,
            kindPlural: copy.kindPlural,
          })}
          actions={
            <Text variant="meta" as="span">
              {t('sectionCount', { count: sectionCount })}
            </Text>
          }
        />
        <Card.Body>
          <ContentField path={[MODULES_FIELD]} />
        </Card.Body>
      </Card>
    </div>
  );
};
