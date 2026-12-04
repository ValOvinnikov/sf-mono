'use client';

import { MediaGrid } from '@platform/components/features/content-editor/media/media-grid';
import { MediaUploadInput } from '@platform/components/features/content-editor/media/media-upload-input';
import { useMediaGridUpload } from '@platform/components/features/content-editor/media/use-media-grid-upload';
import { ArchivedTenantNotice } from '@platform/components/shared/archived-tenant-notice';
import { BackLink } from '@platform/components/shared/back-link';
import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { Icon } from '@platform/components/shared/icon';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { useRouter } from '@platform/i18n/navigation';
import type { TMediaLibrary } from '@platform/server/content/media/load-media-library';
import {
  mediaGridHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { toMediaStorageSummary } from '@platform/utils/media-storage-summary/media-storage-summary';
import { ICONS, SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useId, useTransition, type ReactNode } from 'react';

import { StorageCard } from './components/storage-card';
import { mediaViewVariants } from './media-view-variants';

export type TMediaViewProps = {
  library: Omit<TMediaLibrary, 'openImage'>;
  listQuery: TMediaListQuery;
  basePath: string;
  archivedAt: TMaybeUndefined<Date>;
  canUpgrade: boolean;
  panel?: ReactNode;
};

export const MediaView = ({
  library,
  listQuery,
  basePath,
  archivedAt,
  canUpgrade,
  panel,
}: TMediaViewProps) => {
  const t = useTranslations('contentEditor.media');
  const storageNoteId = useId();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const { tiles, total, totalPages, isLibraryEmpty, storage, uploadLimits } =
    library;
  const { summary: storageSummary, isFull: isStorageFull } =
    toMediaStorageSummary(storage);
  const { gridUpload, chooseFiles, inputRef, handleChosen } =
    useMediaGridUpload(
      uploadLimits,
      { isStorageFull, storageNoteId, canUpgrade },
      () => startTransition(() => router.refresh()),
    );
  const hasPanel = Boolean(panel);
  const { columns, gridColumn, panelColumn, backLink } = mediaViewVariants({
    hasPanel,
  });

  return (
    <PageStack>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          gridUpload && (
            <Button
              variant={BUTTON_VARIANT.PRIMARY}
              size={SIZE.LG}
              focusGround={FOCUS_RING_GROUND.BG}
              isAriaDisabled={isStorageFull}
              aria-describedby={isStorageFull ? storageNoteId : undefined}
              onClick={chooseFiles}
            >
              <Icon name={ICONS.UPLOAD} size={ICON_SIZE.XL} />
              {t('upload')}
            </Button>
          )
        }
      />
      {archivedAt && <ArchivedTenantNotice archivedAt={archivedAt} />}
      <StorageCard
        storage={storage}
        summary={storageSummary}
        canUpgrade={canUpgrade}
        noteId={storageNoteId}
      />
      <div className={columns()}>
        <div className={gridColumn()}>
          <Card>
            <Card.Header
              title={t('imagesTitle')}
              actions={
                <Text variant="meta" as="span">
                  {t('imageCount', { count: total })}
                </Text>
              }
            />
            <Card.Body>
              <MediaGrid
                tiles={tiles}
                total={total}
                totalPages={totalPages}
                isLibraryEmpty={isLibraryEmpty}
                listQuery={listQuery}
                basePath={basePath}
                upload={gridUpload}
              />
            </Card.Body>
          </Card>
        </div>
        {hasPanel && (
          <div className={panelColumn()}>
            <BackLink
              href={mediaGridHref(basePath, listQuery)}
              className={backLink()}
            >
              {t('backToMedia')}
            </BackLink>
            {panel}
          </div>
        )}
      </div>
      {gridUpload && (
        <MediaUploadInput inputRef={inputRef} onChange={handleChosen} />
      )}
    </PageStack>
  );
};
