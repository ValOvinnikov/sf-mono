'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import {
  PreviewPageChoice,
  usePreviewPageChoice,
} from '@platform/components/features/content-editor/preview-page-choice';
import { Card } from '@platform/components/shared/card';
import { Text } from '@platform/components/shared/text';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';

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
  const {
    combined: { savedAt },
  } = useEditorDraftSave();
  const { chosen: page, choose } = usePreviewPageChoice(pages);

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
      pageTitle={page.title}
      siteColorMode={siteColorMode}
      focus={{ moduleId }}
      savedAt={savedAt}
      framing={{
        heading: (
          <PreviewPageChoice
            label={t('previewOn')}
            pages={pages}
            value={page.id}
            onChange={choose}
          />
        ),
      }}
    />
  );
};
