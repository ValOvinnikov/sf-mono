'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { PreviewPageChoice } from '@platform/components/features/content-editor/preview-page-choice';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import type { TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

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
  const [firstPage] = pages;
  const [pageId, setPageId] = useState(firstPage?.id);
  const page = pages.find(({ id }) => id === pageId) ?? firstPage;

  if (!page) {
    return (
      <Card>
        <Card.Body>
          <Text variant="supporting">{t('notUsedYet')}</Text>
        </Card.Body>
      </Card>
    );
  }

  return (
    <ContentPreviewPane
      tenantId={tenantId}
      documentId={page.id}
      pageTitle={page.title ?? untitled(page.type)}
      siteColorMode={siteColorMode}
      focus={{ moduleId }}
      savedAt={savedAt}
      framing={{
        heading: (
          <PreviewPageChoice
            label={t('previewOn')}
            pages={pages}
            value={page.id}
            onChange={setPageId}
          />
        ),
      }}
    />
  );
};
