import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { Button } from '@platform/components/shared/button';
import { ARIA_CURRENT } from '@platform/constants/aria-current';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import type { TGuideRowKind } from '@platform/constants/guide';
import { useContentLanguageHref } from '@platform/context/content-language-provider';
import { Link } from '@platform/i18n/navigation';
import { pageTreeRowKind } from '@platform/utils/page-kind/page-kind';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';

import { guideTreeRowVariants } from './guide-tree-row-variants';

export type TGuideTreeRowProps = {
  page: TPageTreeRow;
  kind: TGuideRowKind;
  isChosen: boolean;
  isCompact?: boolean;
  onChoose?: (id: string) => void;
};

export const GuideTreeRow = ({
  page,
  kind,
  isChosen,
  isCompact = false,
  onChoose,
}: TGuideTreeRowProps) => {
  const title = usePageTreeTitle()(page);
  const href = useContentLanguageHref(page.href);
  const { missingLanguages, status } = page;
  const pageKind = pageTreeRowKind(page);
  const { root, title: titleSlot } = guideTreeRowVariants({
    kind,
    isChosen,
    isCompact,
  });
  const isBadgeShown =
    !isCompact || status !== CONTENT_DOCUMENT_STATUS.PUBLISHED;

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
      {isBadgeShown && <ContentStatusBadge status={status} />}
    </>
  );

  return isUntranslatedPage(page) || !onChoose ? (
    <Link
      href={href}
      className={root()}
      aria-current={isChosen ? ARIA_CURRENT.PAGE : undefined}
    >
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
