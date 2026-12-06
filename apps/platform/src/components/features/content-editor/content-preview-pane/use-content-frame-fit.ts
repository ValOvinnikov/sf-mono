import { DEVICE_FRAME_FIT } from '@platform/constants/device-frame';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import {
  PREVIEW_DEVICE,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import {
  pageBottomPadding,
  useStageAvailableHeight,
} from '@platform/utils/use-stage-available-height/use-stage-available-height';

// Sized for where the pane sticks, so once the page scrolls its bottom stays inside the window.
const stuckStageTop = (stageRect: DOMRect, root: Element) => {
  for (let node = root.parentElement; node; node = node.parentElement) {
    const { position, top } = getComputedStyle(node);
    if (position === 'sticky') {
      return parseFloat(top) + stageRect.top - node.getBoundingClientRect().top;
    }
  }
  return stageRect.top;
};

export const useContentFrameFit = (device: TPreviewDevice) => {
  const isScrollingWithPage = !useMediaQuery(MEDIA_QUERY.LG_UP);
  const { rootRef, stageRef, availableHeight } = useStageAvailableHeight(
    device,
    {
      isScrollingWithPage,
      bottomRoom: pageBottomPadding,
      stageTop: isScrollingWithPage ? undefined : stuckStageTop,
    },
  );
  const fit = {
    mode: DEVICE_FRAME_FIT.PAGE,
    availableHeight:
      device === PREVIEW_DEVICE.DESKTOP ? availableHeight : undefined,
  };

  return { rootRef, stageRef, fit };
};
