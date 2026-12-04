'use client';

import { LoadingStatus } from '@platform/components/shared/loading-status';
import { Pagination } from '@platform/components/shared/pagination';
import { Text } from '@platform/components/shared/text';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { MEDIA_PAGE_SIZE, MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

import { MediaChoiceTiles } from './components/media-choice-tiles';
import { MediaDropTile } from './components/media-drop-tile';
import { MediaGridSkeleton } from './components/media-grid-skeleton';
import { MediaGridToolbar } from './components/media-grid-toolbar';
import { MediaImageTile } from './components/media-image-tile';
import { MediaUploadAnnouncer } from './components/media-upload-announcer';
import { MediaUploadTile } from './components/media-upload-tile';
import type { TMediaGridMode } from './media-grid-choice';
import type { TMediaGridUpload } from './media-grid-upload';
import { mediaGridVariants } from './media-grid-variants';
import { useMediaGridDrop } from './use-media-grid-drop';
import { useMediaGridNavigation } from './use-media-grid-navigation';

export type TMediaGridProps = {
  tiles: TMediaTile[];
  total: number;
  totalPages: number;
  listQuery: TMediaListQuery;
  upload?: TMediaGridUpload;
} & TMediaGridMode;

export const MediaGrid = ({
  tiles,
  total,
  totalPages,
  listQuery,
  upload,
  ...mode
}: TMediaGridProps) => {
  const t = useTranslations('contentEditor.media');
  const { isPending, sort, onSearch, onSort, pageTarget } =
    useMediaGridNavigation(listQuery, mode);
  const { isDragging, dropHandlers } = useMediaGridDrop(upload?.onFiles);
  const { search, page, image } = listQuery;
  const { basePath = '', choice } = mode;
  const {
    root,
    dropArea,
    tiles: tilesClass,
    grid,
    empty,
    emptyTitle,
    footer,
  } = mediaGridVariants({ isDragging, isChoosing: Boolean(choice) });
  const inFlight =
    upload?.uploads.filter(({ phase }) => phase !== MEDIA_UPLOAD_PHASE.DONE) ??
    [];
  const range = toPageRange({
    page,
    pageSize: MEDIA_PAGE_SIZE,
    rowCount: tiles.length,
    total,
  });

  return (
    <div className={root()}>
      <MediaGridToolbar
        key={search}
        search={search}
        sort={sort}
        onSearch={onSearch}
        onSort={onSort}
      />
      <LoadingStatus isLoading={isPending} label={t('updating')} />
      {total === 0 && !isPending && (
        <div className={empty()}>
          {search ? (
            <Text variant="supporting">{t('noMatches', { search })}</Text>
          ) : (
            <>
              <Text className={emptyTitle()}>{t('emptyTitle')}</Text>
              <Text variant="supporting">{t('emptyDescription')}</Text>
            </>
          )}
        </div>
      )}
      <div className={dropArea()} {...dropHandlers}>
        <div className={tilesClass()}>
          <ul role={ARIA_ROLE.LIST} className={grid()}>
            {upload && (
              <li>
                <MediaDropTile
                  uploadLimitBytes={upload.uploadLimitBytes}
                  isDragging={isDragging}
                  isStorageFull={upload.isStorageFull}
                  storageNoteId={upload.storageNoteId}
                  onChoose={upload.onChoose}
                />
              </li>
            )}
            {upload &&
              inFlight.map((item) => (
                <MediaUploadTile
                  key={item.id}
                  upload={item}
                  canUpgrade={upload.canUpgrade}
                  onDismiss={upload.onDismiss}
                />
              ))}
            {isPending && <MediaGridSkeleton />}
            {!isPending &&
              !choice &&
              tiles.map((tile) => (
                <li key={tile.id}>
                  <MediaImageTile
                    tile={tile}
                    href={mediaListHref(basePath, {
                      ...listQuery,
                      image: tile.id,
                    })}
                    isSelected={tile.id === image}
                  />
                </li>
              ))}
          </ul>
          {!isPending && choice && (
            <MediaChoiceTiles
              tiles={tiles}
              choice={choice}
              className={grid()}
            />
          )}
        </div>
      </div>
      {upload && <MediaUploadAnnouncer uploads={upload.uploads} />}
      {total > 0 && (
        <div className={footer()}>
          <span>{t('showing', range)}</span>
          <Pagination page={page} totalPages={totalPages} {...pageTarget} />
        </div>
      )}
    </div>
  );
};
