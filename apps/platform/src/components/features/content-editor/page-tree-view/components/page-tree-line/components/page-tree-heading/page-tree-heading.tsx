import { ContentLanguageLink } from '@platform/components/features/content-editor/content-language-link';
import type { TPageTreeLineHeading } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line-heading';
import { pageTreeLineVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line-variants';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { Text } from '@platform/components/shared/text';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useTranslations } from 'next-intl';

export type TPageTreeHeadingProps = {
  row: TPageTreeRow;
  heading: TPageTreeLineHeading;
};

export const PageTreeHeading = ({
  row,
  heading: { detail, path },
}: TPageTreeHeadingProps) => {
  const t = useTranslations('pageTree');
  const title = usePageTreeTitle()(row);
  const { id, href, isGuide } = row;
  const classes = pageTreeLineVariants();

  return (
    <span className={classes.heading()}>
      <span className={classes.titleCell()}>
        <span className={classes.title()} title={title}>
          <ContentLanguageLink href={href} isPlain={true}>
            {title}
          </ContentLanguageLink>
        </span>
        {path && (
          <span className={classes.title()} title={path}>
            <Text as="span" variant="meta">
              {path}
            </Text>
          </span>
        )}
      </span>
      <SampleBadge documentId={id} />
      {isGuide && (
        <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
          {t('guide')}
        </StatusBadge>
      )}
      {detail && (
        <Text as="span" variant="meta" className={classes.detail()}>
          {detail}
        </Text>
      )}
    </span>
  );
};
