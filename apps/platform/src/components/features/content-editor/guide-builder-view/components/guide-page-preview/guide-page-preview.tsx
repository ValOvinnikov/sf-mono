import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { Card } from '@platform/components/shared/card';
import { LinkButton } from '@platform/components/shared/link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { SIZE, type TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TGuidePagePreviewProps = {
  tenantId: string;
  page: TPageTreeRow;
  siteColorMode: TColorMode;
};

export const GuidePagePreview = ({
  tenantId,
  page,
  siteColorMode,
}: TGuidePagePreviewProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(page);

  return (
    <Card>
      <Card.Header
        title={title}
        actions={
          <LinkButton
            href={page.href}
            variant={BUTTON_VARIANT.SECONDARY}
            size={SIZE.SM}
          >
            {t('editPage')}
          </LinkButton>
        }
      />
      <Card.Body>
        <ContentPreviewPane
          tenantId={tenantId}
          documentId={page.id}
          pageTitle={title}
          siteColorMode={siteColorMode}
        />
      </Card.Body>
    </Card>
  );
};
