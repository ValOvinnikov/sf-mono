import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import type { TGuideRowKind } from '@platform/constants/guide';
import { useContentLanguageHref } from '@platform/context/content-language-provider';
import { Link } from '@platform/i18n/navigation';
import { pageTreeRowKind } from '@platform/utils/page-kind/page-kind';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';

import { guideSidebarRowVariants } from './guide-sidebar-row-variants';

export type TGuideSidebarRowProps = {
  page: TPageTreeRow;
  kind: TGuideRowKind;
  isChosen: boolean;
  onChoose: (id: string) => void;
};

export const GuideSidebarRow = ({
  page,
  kind,
  isChosen,
  onChoose,
}: TGuideSidebarRowProps) => {
  const title = usePageTreeTitle()(page);
  const href = useContentLanguageHref(page.href);
  const { missingLanguages, status } = page;
  const pageKind = pageTreeRowKind(page);
  const { root, title: titleSlot } = guideSidebarRowVariants({
    kind,
    isChosen,
  });

  const content = (
    <>
      {pageKind && (
        <PageKindGlyph kind={pageKind} size={CONTENT_GLYPH_SIZE.ROW} />
      )}
      <span className={titleSlot()}>{title}</span>
      {isUntranslatedPage(page) && (
        <ContentLanguages
          languages={missingLanguages}
          missingLanguages={missingLanguages}
        />
      )}
      <ContentStatusBadge status={status} />
    </>
  );

  return isUntranslatedPage(page) ? (
    <Link href={href} className={root()}>
      {content}
    </Link>
  ) : (
    <Button
      variant={BUTTON_VARIANT.UNSTYLED}
      className={root()}
      aria-current={isChosen || undefined}
      onClick={() => onChoose(page.id)}
    >
      {content}
    </Button>
  );
};
