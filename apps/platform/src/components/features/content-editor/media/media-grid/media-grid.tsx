'use client';

import type { TMediaUploadItem } from '@platform/components/features/content-editor/media/use-media-upload-items';
import { Pagination } from '@platform/components/shared/pagination';
import { Text } from '@platform/components/shared/text';
import { MEDIA_PAGE_SIZE, MEDIA_UPLOAD_PHASE } from '@platform/constants/media';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';

import { MediaDropTile } from './components/media-drop-tile';
import { MediaGridSkeleton } from './components/media-grid-skeleton';
import { MediaGridToolbar } from './components/media-grid-toolbar';
import { MediaImageTile } from './components/media-image-tile';
import { MediaUploadAnnouncer } from './components/media-upload-announcer';
import { MediaUploadTile } from './components/media-upload-tile';
import { mediaGridVariants } from './media-grid-variants';
import { useMediaGridDrop } from './use-media-grid-drop';

export type TMediaGridUpload = {
  uploads: TMediaUploadItem[];
  uploadLimitBytes: number;
  onFiles: (files: File[]) => void;
  onChoose: () => void;
  onDismiss: (id: string) => void;
};

export type TMediaGridProps = {
  tiles: TMediaTile[];
  total: number;
  totalPages: number;
  listQuery: TMediaListQuery;
  basePath: string;
  upload?: TMediaGridUpload;
};

export const MediaGrid = ({
  tiles,
  total,
  totalPages,
  listQuery,
  basePath,
  upload,
}: TMediaGridProps) => {
  const t = useTranslations('contentEditor.media');
  const { isPending, navigate } = useListNavigation(listQuery, (next) =>
    mediaListHref(basePath, next),
  );
  const [sort, setOptimisticSort] = useOptimistic(listQuery.sort);
  const { isDragging, dropHandlers } = useMediaGridDrop(upload?.onFiles);
  const { search, page, image } = listQuery;
  const {
    root,
    dropArea,
    tiles: tilesClass,
    empty,
    emptyTitle,
    footer,
  } = mediaGridVariants({ isDragging });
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
        isPending={isPending}
        onSearch={(nextSearch) => navigate({ search: nextSearch })}
        onSort={(nextSort) =>
          navigate({ sort: nextSort }, () => setOptimisticSort(nextSort))
        }
      />
      {total === 0 && (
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
        <ul role="list" className={tilesClass()}>
          {upload && (
            <li>
              <MediaDropTile
                uploadLimitBytes={upload.uploadLimitBytes}
                isDragging={isDragging}
                onChoose={upload.onChoose}
              />
            </li>
          )}
          {upload &&
            inFlight.map((item) => (
              <MediaUploadTile
                key={item.id}
                upload={item}
                onDismiss={upload.onDismiss}
              />
            ))}
          {isPending ? (
            <MediaGridSkeleton />
          ) : (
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
            ))
          )}
        </ul>
      </div>
      {upload && <MediaUploadAnnouncer uploads={upload.uploads} />}
      {total > 0 && (
        <div className={footer()}>
          <span>{t('showing', range)}</span>
          <Pagination
            page={page}
            totalPages={totalPages}
            pageHref={(target) =>
              mediaListHref(basePath, { ...listQuery, page: target })
            }
          />
        </div>
      )}
    </div>
  );
};
