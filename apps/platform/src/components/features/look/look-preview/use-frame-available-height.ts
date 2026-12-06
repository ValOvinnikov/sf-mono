import { DEVICE_FRAME_LIMIT } from '@platform/constants/device-frame';
import { LOOK_LAYOUT_LIMIT } from '@platform/constants/look-layout';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import type { TPreviewDevice } from '@platform/constants/preview';
import { SAVE_BAR_HEIGHT_PROPERTY } from '@platform/constants/settings-form';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import {
  pageBottomPadding,
  useStageAvailableHeight,
} from '@platform/utils/use-stage-available-height/use-stage-available-height';

const DOCKED_SAVE_BAR_ROOM =
  LOOK_LAYOUT_LIMIT.DOCKED_SAVE_BAR_HEIGHT +
  LOOK_LAYOUT_LIMIT.DOCKED_SAVE_BAR_CLEARANCE;

const shownSaveBarHeight = () =>
  parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      SAVE_BAR_HEIGHT_PROPERTY,
    ),
  ) || 0;

// Sized as if the docked save bar shows, so its arrival never pushes the sticky preview under the jump index.
const dockedBottomRoom = (element: Element) =>
  Math.max(
    pageBottomPadding(element) -
      shownSaveBarHeight() +
      LOOK_LAYOUT_LIMIT.DOCKED_SAVE_BAR_HEIGHT,
    DOCKED_SAVE_BAR_ROOM,
  );

export const useFrameAvailableHeight = (
  device: TPreviewDevice,
  isScrollingWithPage: boolean,
) => {
  const isHeightCapped = useMediaQuery(MEDIA_QUERY.LG_UP);

  return useStageAvailableHeight(device, {
    isScrollingWithPage,
    bottomRoom: isScrollingWithPage ? pageBottomPadding : dockedBottomRoom,
    maxHeight: isHeightCapped ? DEVICE_FRAME_LIMIT.PAGE_HEIGHT : undefined,
  });
};
