import { Skeleton } from '@platform/components/shared/skeleton';
import { MEDIA_GRID_SKELETON_TILES } from '@platform/constants/media';
import { range } from 'remeda';

import { mediaGridSkeletonVariants } from './media-grid-skeleton-variants';

export const MediaGridSkeleton = () => (
  <>
    {range(0, MEDIA_GRID_SKELETON_TILES).map((tile) => (
      <li key={tile} aria-hidden={true}>
        <Skeleton className={mediaGridSkeletonVariants()} />
      </li>
    ))}
  </>
);
