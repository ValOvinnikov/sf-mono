'use client';

import { LoadingStatus } from '@platform/components/shared/loading-status';
import { Pagination } from '@platform/components/shared/pagination';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { MEDIA_PAGE_SIZE, MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import type { TMediaLibrary } from '@platform/server/content/media/load-media-library';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

import { MediaChoiceTiles } from './components/media-choice-tiles';
import { MediaDropTile } from './components/media-drop-tile';
import { MediaGridEmpty } from './components/media-grid-empty';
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

export type TMediaGridListing = Pick<
  TMediaLibrary,
  'tiles' | 'total' | 'totalPages' | 'isLibraryEmpty'
>;

export type TMediaGridProps = {
  listing: TMediaGridListing;
  listQuery: TMediaListQuery;
  upload?: TMediaGridUpload;
} & TMediaGridMode;

export const MediaGrid = ({
  listing,
  listQuery,
  upload,
  ...mode
}: TMediaGridProps) => {
  const t = useTranslations('contentEditor.media');
  const { isPending, sort, usageFilter, onSearch, onSort, pageTarget } =
    useMediaGridNavigation(listQuery, mode);
  const { isDragging, dropHandlers } = useMediaGridDrop(upload?.onFiles);
  const { tiles, total, totalPages, isLibraryEmpty } = listing;
  const { search, page, image } = listQuery;
  const { basePath = '', choice } = mode;
  const {
    root,
    dropArea,
    tiles: tilesClass,
    grid,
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
        usageFilter={usageFilter}
        onSearch={onSearch}
        onSort={onSort}
      />
      <LoadingStatus isLoading={isPending} label={t('updating')} />
      {total === 0 && !isPending && (
        <MediaGridEmpty
          search={search}
          usage={listQuery.usage}
          isLibraryEmpty={isLibraryEmpty}
        />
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
