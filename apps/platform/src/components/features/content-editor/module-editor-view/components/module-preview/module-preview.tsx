'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { Card } from '@platform/components/shared/card';
import { OptionSelect } from '@platform/components/shared/option-select';
import { Text } from '@platform/components/shared/text';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import type { TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { modulePreviewVariants } from './module-preview-variants';

type TModulePreviewProps = {
  tenantId: string;
  moduleId: string;
  pages: readonly TSharedChangePage[];
  siteColorMode: TColorMode;
};

export const ModulePreview = ({
  tenantId,
  moduleId,
  pages,
  siteColorMode,
}: TModulePreviewProps) => {
  const t = useTranslations('moduleEditor');
  const untitled = useUntitledContentTitle();
  const {
    combined: { savedAt },
  } = useEditorDraftSave();
  const labelId = useId();
  const [firstPage] = pages;
  const [pageId, setPageId] = useState(firstPage?.id);
  const page = pages.find(({ id }) => id === pageId) ?? firstPage;
  const { controls } = modulePreviewVariants();

  if (!page) {
    return (
      <Card>
        <Card.Body>
          <Text variant="supporting">{t('notUsedYet')}</Text>
        </Card.Body>
      </Card>
    );
  }

  const titleOf = ({ title, type }: TSharedChangePage) =>
    title ?? untitled(type);

  return (
    <ContentPreviewPane
      tenantId={tenantId}
      documentId={page.id}
      pageTitle={titleOf(page)}
      siteColorMode={siteColorMode}
      focus={{ moduleId }}
      savedAt={savedAt}
      framing={{
        heading: (
          <span className={controls()}>
            <Text as="span" id={labelId} variant="meta">
              {t('previewOn')}
            </Text>
            <OptionSelect
              aria={{ labelledBy: labelId }}
              options={pages.map((option) => ({
                value: option.id,
                label: titleOf(option),
              }))}
              value={page.id}
              onChange={setPageId}
            />
          </span>
        ),
      }}
    />
  );
};
