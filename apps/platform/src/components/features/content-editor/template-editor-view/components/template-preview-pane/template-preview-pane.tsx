'use client';

import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import type { TTemplateSamplePage } from '@platform/components/features/content-editor/template-editor-view/template-editor-types';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { Card } from '@platform/components/shared/card';
import { Heading } from '@platform/components/shared/heading';
import { OptionSelect } from '@platform/components/shared/option-select';
import { Text } from '@platform/components/shared/text';
import type { TTemplateKindType } from '@platform/constants/content-section-editors';
import type { TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { templatePreviewPaneVariants } from './template-preview-pane-variants';

type TTemplatePreviewPaneProps = {
  kind: TTemplateKindType;
  tenantId: string;
  samplePages: readonly TTemplateSamplePage[];
  siteColorMode: TColorMode;
  focusedModuleId: TMaybeUndefined<string>;
  keptModuleIds: readonly string[];
  savedAt: TMaybeUndefined<Date>;
};

export const TemplatePreviewPane = ({
  kind,
  tenantId,
  samplePages,
  siteColorMode,
  focusedModuleId,
  keptModuleIds,
  savedAt,
}: TTemplatePreviewPaneProps) => {
  const t = useTranslations('templateEditor');
  const copy = useTemplateKindCopy(kind);
  const [sampleId, setSampleId] = useState(samplePages[0]?.id);
  const sample = samplePages.find(({ id }) => id === sampleId);
  const { heading } = templatePreviewPaneVariants();
  const title = t('previewHeading', { kind: copy.kind });

  if (!sample) {
    return (
      <Card>
        <Card.Header title={title} />
        <Card.Body>
          <Text variant="meta">
            {t('noSamplePage', {
              kind: copy.kind,
              kindPlural: copy.kindPlural,
            })}
          </Text>
        </Card.Body>
      </Card>
    );
  }

  return (
    <ContentPreviewPane
      tenantId={tenantId}
      documentId={sample.id}
      pageTitle={sample.title ?? copy.name}
      siteColorMode={siteColorMode}
      focusedModuleId={focusedModuleId}
      keptModuleIds={keptModuleIds}
      savedAt={savedAt}
      heading={
        <div className={heading()}>
          <Heading level={2} size="previewTitle">
            {title}
          </Heading>
          <OptionSelect
            aria={{ label: t('samplePage') }}
            value={sample.id}
            onChange={setSampleId}
            options={samplePages.map(({ id, title: pageTitle }) => ({
              value: id,
              label: pageTitle ?? copy.name,
            }))}
          />
        </div>
      }
      note={t('dimmedNote', { kind: copy.kind })}
    />
  );
};
