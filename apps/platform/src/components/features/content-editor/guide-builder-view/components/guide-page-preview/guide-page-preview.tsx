import { ContentPreviewPane } from '@platform/components/features/content-editor/content-preview-pane';
import { Card } from '@platform/components/shared/card';
import { LinkButton } from '@platform/components/shared/link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useContentLanguageHref } from '@platform/context/content-language-provider';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { SIZE, type TColorMode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export type TGuidePagePreviewProps = {
  tenantId: string;
  page: TPageTreeRow;
  siteColorMode: TColorMode;
  savedAt: TMaybeUndefined<Date>;
};

export const GuidePagePreview = ({
  tenantId,
  page,
  siteColorMode,
  savedAt,
}: TGuidePagePreviewProps) => {
  const t = useTranslations('guide');
  const title = usePageTreeTitle()(page);
  const editHref = useContentLanguageHref(page.href);

  return (
    <Card>
      <Card.Header
        title={title}
        actions={
          <LinkButton
            href={editHref}
            buttonStyle={{ variant: BUTTON_VARIANT.SECONDARY, size: SIZE.SM }}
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
          savedAt={savedAt}
        />
      </Card.Body>
    </Card>
  );
};
