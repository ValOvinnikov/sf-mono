'use client';

import {
  ContentPreviewPane,
  type TPreviewFocus,
} from '@platform/components/features/content-editor/content-preview-pane';
import { PreviewPageChoice } from '@platform/components/features/content-editor/preview-page-choice';
import { useTemplateKindCopy } from '@platform/components/features/content-editor/template-editor-view/use-template-kind-copy';
import { Card } from '@platform/components/shared/card';
import { Heading } from '@platform/components/shared/heading';
import { Text } from '@platform/components/shared/text';
import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import type { TColorMode } from '@shinefold/config';
import type { TTemplateType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { templatePreviewPaneVariants } from './template-preview-pane-variants';

type TTemplatePreviewPaneProps = {
  kind: TTemplateType;
  tenantId: string;
  pages: readonly TSharedChangePage[];
  siteColorMode: TColorMode;
  focus: TPreviewFocus;
  savedAt: TMaybeUndefined<Date>;
};

export const TemplatePreviewPane = ({
  kind,
  tenantId,
  pages,
  siteColorMode,
  focus,
  savedAt,
}: TTemplatePreviewPaneProps) => {
  const t = useTranslations('templateEditor');
  const copy = useTemplateKindCopy(kind);
  const untitled = useUntitledContentTitle();
  const [firstPage] = pages;
  const [pageId, setPageId] = useState(firstPage?.id);
  const page = pages.find(({ id }) => id === pageId) ?? firstPage;
  const { heading } = templatePreviewPaneVariants();
  const title = t('previewHeading');

  if (!page) {
    return (
      <Card>
        <Card.Header title={title} />
        <Card.Body>
          <Text variant="meta">{t('noPage')}</Text>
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
      focus={focus}
      savedAt={savedAt}
      framing={{
        heading: (
          <div className={heading()}>
            <Heading level={2} size="previewTitle">
              {title}
            </Heading>
            {hasArrayGotMultipleItems(pages) && (
              <PreviewPageChoice
                label={t('previewWith')}
                pages={pages}
                value={page.id}
                onChange={setPageId}
              />
            )}
          </div>
        ),
        note: t('dimmedNote', { kind: copy.kind }),
      }}
    />
  );
};
