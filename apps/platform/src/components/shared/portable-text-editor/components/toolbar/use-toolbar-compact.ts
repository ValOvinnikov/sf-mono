import { MEDIA_QUERY } from '@platform/constants/media-query';
import { TOOLBAR_FULL_ROW_MIN_WIDTH } from '@platform/constants/portable-text';
import { useElementSize } from '@platform/utils/use-element-size/use-element-size';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import { isUndefined } from '@shinefold/utils/primitives';
import { useRef } from 'react';

export const useToolbarCompact = (hasStyleMenu: boolean) => {
  const isMdUp = useMediaQuery(MEDIA_QUERY.MD_UP);
  const rootRef = useRef<HTMLDivElement>(null);
  const rootWidth = useElementSize(rootRef)?.width;
  const isCompact =
    hasStyleMenu &&
    (!isMdUp ||
      (!isUndefined(rootWidth) && rootWidth < TOOLBAR_FULL_ROW_MIN_WIDTH));

  return { rootRef, isCompact };
};
