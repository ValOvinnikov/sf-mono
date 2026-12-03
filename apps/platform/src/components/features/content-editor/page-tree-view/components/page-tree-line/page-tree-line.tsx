import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { Icon } from '@platform/components/shared/icon';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { Text } from '@platform/components/shared/text';
import { TextLink } from '@platform/components/shared/text-link';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { ICON_SIZE } from '@platform/constants/icon';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ICONS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { pageTreeDepthStyle } from './page-tree-depth-style';
import { pageTreeLineVariants } from './page-tree-line-variants';

export type TPageTreeLineProps = {
  row: TPageTreeRow;
  title: string;
  depth: number;
  detail: TMaybeUndefined<string>;
  isLocked: boolean;
  leading: ReactNode;
  note?: ReactNode;
  actions?: ReactNode;
};

export const PageTreeLine = ({
  row,
  title,
  depth,
  detail,
  isLocked,
  leading,
  note,
  actions,
}: TPageTreeLineProps) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { id, href, address, languages, status, isGuide } = row;
  const classes = pageTreeLineVariants();
  const hasPlace = Boolean(address || detail || isLocked || note);

  return (
    <div className={classes.frame()} style={pageTreeDepthStyle(depth)}>
      <div className={classes.root()}>
        <span className={classes.page()}>
          <span className={classes.leading()}>{leading}</span>
          <span className={classes.heading()}>
            <TextLink href={href}>{title}</TextLink>
            <SampleBadge documentId={id} />
            {isGuide && (
              <StatusBadge tone={BADGE_TONE.NEUTRAL} hasDot={false}>
                {t('guide')}
              </StatusBadge>
            )}
          </span>
        </span>
        <span className={classes.meta()}>
          <span className={classes.place()}>
            {hasPlace && (
              <span className={classes.columnName()}>{t('columnAddress')}</span>
            )}
            {address && (
              <Text as="span" variant="meta" className={classes.address()}>
                {address}
              </Text>
            )}
            {detail && (
              <Text as="span" variant="meta">
                {detail}
              </Text>
            )}
            {isLocked && (
              <Text as="span" variant="meta" className={classes.locked()}>
                <Icon name={ICONS.LOCK} size={ICON_SIZE.SM} />
                {t('keptUpToDate')}
              </Text>
            )}
            {note}
          </span>
          <span className={classes.languages()}>
            {hasLength(languages) && (
              <>
                <span className={classes.columnName()}>
                  {tList('columnLanguages')}
                </span>
                <ContentLanguages languages={languages} />
              </>
            )}
          </span>
          <span className={classes.status()}>
            <span className={classes.columnName()}>
              {tList('columnStatus')}
            </span>
            {isLocked ? (
              <StatusBadge tone={BADGE_TONE.NEUTRAL}>{t('locked')}</StatusBadge>
            ) : (
              <ContentStatusBadge status={status} />
            )}
          </span>
        </span>
        <span className={classes.actions()}>{actions}</span>
      </div>
    </div>
  );
};
