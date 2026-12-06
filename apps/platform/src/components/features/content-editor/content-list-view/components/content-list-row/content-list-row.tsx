import { ContentLanguageLink } from '@platform/components/features/content-editor/content-language-link';
import { ContentLanguages } from '@platform/components/features/content-editor/content-languages';
import { ContentUpdatedAt } from '@platform/components/features/content-editor/content-list-view/components/content-updated-at/content-updated-at';
import { ContentRowMenu } from '@platform/components/features/content-editor/content-row-menu';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { PersonLinkMenuItem } from '@platform/components/features/content-editor/person-link-menu-item';
import { SampleBadge } from '@platform/components/features/content-editor/sample-badge';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import type { TPersonLink } from '@platform/server/content/load-person-link';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { contentListRowVariants } from './content-list-row-variants';

const SECTIONS_WITHOUT_UPDATED = [
  CONTENT_SECTION.MODULES,
  CONTENT_SECTION.TEMPLATES,
] as const;

export type TContentListRowProps = {
  row: TContentListRow;
  target: TContentListTarget;
  hasLanguages: boolean;
  personLink?: TPersonLink;
  titleStart?: ReactNode;
  cells?: ReactNode;
  menu?: ReactNode;
};

export const ContentListRow = ({
  row,
  target,
  hasLanguages,
  personLink,
  titleStart,
  cells,
  menu,
}: TContentListRowProps) => {
  const t = useTranslations('contentList');
  const untitled = useUntitledContentTitle();
  const {
    id,
    type,
    title,
    status,
    languages,
    missingLanguages,
    updatedAt,
    href,
    publishedAt,
    topicTitle,
    isToReview,
  } = row;
  const shownTitle = title ?? untitled(type);
  const hasKind = target.section === CONTENT_SECTION.REUSABLE_BLOCKS;
  const hasTopic = target.section === CONTENT_SECTION.POSTS;
  const hasUpdated = !isOneOf(SECTIONS_WITHOUT_UPDATED, target.section);
  const isLinked = personLink?.linkedPersonId === id;
  const {
    title: titleClass,
    status: statusClass,
    muted,
  } = contentListRowVariants();

  return (
    <DataTableShell.Row>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TITLE}>
        <span className={titleClass()}>
          {titleStart}
          <ContentLanguageLink href={href} isPlain={true}>
            {title ?? <span className={muted()}>{shownTitle}</span>}
          </ContentLanguageLink>
          {isLinked && (
            <StatusBadge tone={BADGE_TONE.NEUTRAL}>
              {t('personLink.you')}
            </StatusBadge>
          )}
          <SampleBadge documentId={id} />
        </span>
      </DataTableShell.Cell>
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.STATUS}>
        <span className={statusClass()}>
          <ContentStatusBadge status={status} publishedAt={publishedAt} />
          {isToReview && (
            <StatusBadge tone={BADGE_TONE.BRAND}>{t('toReview')}</StatusBadge>
          )}
        </span>
      </DataTableShell.Cell>
      {cells}
      {hasKind && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.KIND}>
          {t(`kinds.${type}`)}
        </DataTableShell.Cell>
      )}
      {hasTopic && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.TOPIC}>
          {topicTitle ?? <span className={muted()}>{t('noTopic')}</span>}
        </DataTableShell.Cell>
      )}
      {hasLanguages && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.LANGUAGES}>
          {hasLength(languages) && (
            <ContentLanguages
              languages={languages}
              missingLanguages={missingLanguages}
            />
          )}
        </DataTableShell.Cell>
      )}
      {hasUpdated && (
        <DataTableShell.Cell column={CONTENT_LIST_COLUMN.UPDATED}>
          <ContentUpdatedAt updatedAt={updatedAt} />
        </DataTableShell.Cell>
      )}
      <DataTableShell.Cell column={CONTENT_LIST_COLUMN.ACTIONS}>
        {menu ?? (
          <ContentRowMenu
            target={target}
            document={{ id, type, title: shownTitle, status }}
          >
            {personLink && (
              <PersonLinkMenuItem
                tenantId={target.tenantId}
                personId={id}
                name={shownTitle}
                isLinked={isLinked}
              />
            )}
          </ContentRowMenu>
        )}
      </DataTableShell.Cell>
    </DataTableShell.Row>
  );
};
