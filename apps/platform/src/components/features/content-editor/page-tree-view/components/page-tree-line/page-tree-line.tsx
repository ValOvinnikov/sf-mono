import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { ContentUpdatedAt } from '@platform/components/features/content-editor/content-updated-at';
import { PageKindGlyph } from '@platform/components/features/content-editor/page-kind-glyph';
import { Icon } from '@platform/components/shared/icon';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { Text } from '@platform/components/shared/text';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import { ICON_SIZE } from '@platform/constants/icon';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import { pageTreeRowKind } from '@platform/utils/page-kind/page-kind';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ICONS } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { PageTreeHeading } from './components/page-tree-heading/page-tree-heading';
import { pageTreeDepthStyle } from './page-tree-depth-style';
import type { TPageTreeLineHeading } from './page-tree-line-heading';
import { pageTreeLineVariants } from './page-tree-line-variants';

export type TPageTreeLineProps = {
  row: TPageTreeRow;
  depth: number;
  hasLanguages: boolean;
  heading?: TPageTreeLineHeading;
  leading: ReactNode;
  note?: ReactNode;
  actions?: ReactNode;
};

export const PageTreeLine = ({
  row,
  depth,
  hasLanguages,
  heading = {},
  leading,
  note,
  actions,
}: TPageTreeLineProps) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { type, address, languages, missingLanguages, status, updatedAt } = row;
  const isLocked = type === LOCKED_PAGE_TYPE;
  const kind = pageTreeRowKind(row);
  const classes = pageTreeLineVariants({ hasLanguages });

  return (
    <div className={classes.frame()} style={pageTreeDepthStyle(depth)}>
      <div className={classes.root()}>
        <span className={classes.leading()}>
          {leading}
          {kind && <PageKindGlyph kind={kind} size={CONTENT_GLYPH_SIZE.ROW} />}
        </span>
        <span className={classes.body()}>
          <PageTreeHeading row={row} heading={heading} />
          <span className={classes.meta()}>
            <span className={classes.place()}>
              {address && (
                <>
                  <span className={classes.columnName()}>{t('columnUrl')}</span>
                  <span className={classes.address()} title={address}>
                    <Text as="span" variant="meta">
                      {address}
                    </Text>
                  </span>
                </>
              )}
              {isLocked && (
                <Text as="span" variant="meta" className={classes.locked()}>
                  <Icon name={ICONS.LOCK} size={ICON_SIZE.SM} />
                  {t('keptUpToDate')}
                </Text>
              )}
              {note}
            </span>
            {hasLanguages && (
              <span className={classes.languages()}>
                {hasLength(languages) && (
                  <>
                    <span className={classes.columnName()}>
                      {tList('columnLanguages')}
                    </span>
                    <ContentLanguages
                      languages={languages}
                      missingLanguages={missingLanguages}
                    />
                  </>
                )}
              </span>
            )}
            <span className={classes.status()}>
              <span className={classes.columnName()}>
                {tList('columnStatus')}
              </span>
              {isLocked ? (
                <StatusBadge tone={BADGE_TONE.NEUTRAL}>
                  {t('locked')}
                </StatusBadge>
              ) : (
                <ContentStatusBadge status={status} />
              )}
            </span>
            <span className={classes.updated()}>
              <span className={classes.columnName()}>
                {tList('columnUpdated')}
              </span>
              <ContentUpdatedAt updatedAt={updatedAt} />
            </span>
          </span>
          <span className={classes.actions()}>{actions}</span>
        </span>
      </div>
    </div>
  );
};
