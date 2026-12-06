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

export const useContentFrameFit = (device: TPreviewDevice) => {
  const isScrollingWithPage = !useMediaQuery(MEDIA_QUERY.LG_UP);
  const { rootRef, stageRef, availableHeight } = useStageAvailableHeight(
    device,
    { isScrollingWithPage, bottomRoom: pageBottomPadding },
  );
  const fit = {
    mode: DEVICE_FRAME_FIT.PAGE,
    availableHeight:
      device === PREVIEW_DEVICE.DESKTOP ? availableHeight : undefined,
  };

  return { rootRef, stageRef, fit };
};
