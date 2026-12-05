'use client';

import {
  ContentField,
  useContentDocumentForm,
} from '@platform/components/features/content-editor/content-document-form';
import { TemplateHeroField } from '@platform/components/features/content-editor/template-editor-view/components/template-hero-field/template-hero-field';
import { TemplateUsedBy } from '@platform/components/features/content-editor/template-editor-view/components/template-used-by/template-used-by';
import type { TTemplatePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import { readReferenceMembers } from '@platform/utils/reference-value/reference-value';
import {
  type TTemplateType,
  MODULES_FIELD,
  TITLE_FIELD,
} from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';

import { templateEditorCardsVariants } from './template-editor-cards-variants';

type TTemplateEditorCardsProps = {
  kind: TTemplateType;
  pages: readonly TTemplatePage[];
};

export const TemplateEditorCards = ({
  kind,
  pages,
}: TTemplateEditorCardsProps) => {
  const t = useTranslations('templateEditor');
  const copy = useTemplateKindCopy(kind);
  const { document } = useContentDocumentForm();
  const sectionCount = readReferenceMembers(document[MODULES_FIELD]).length;
  const { root, fields } = templateEditorCardsVariants();

  return (
    <div className={root()}>
      <Card>
        <Card.Header title={t('template')} />
        <Card.Body className={fields()}>
          <ContentField path={[TITLE_FIELD]} />
          <TemplateUsedBy pages={pages} />
        </Card.Body>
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
          supportingText={
            kind === 'template_post' ? t('postPlacement') : t('pagePlacement')
          }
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
