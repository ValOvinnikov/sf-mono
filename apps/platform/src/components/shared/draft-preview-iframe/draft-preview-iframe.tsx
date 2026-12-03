import {
  PREVIEW_DEVICE_HEIGHT,
  type TPreviewDevice,
} from '@platform/constants/preview';
import type { TMaybeNull } from '@shinefold/config';
import type { Ref } from 'react';

import { draftPreviewIframeVariants } from './draft-preview-iframe-variants';

type TDraftPreviewIframeProps = {
  src: string;
  title: string;
  device: TPreviewDevice;
  ref?: Ref<TMaybeNull<HTMLIFrameElement>>;
};

export const DraftPreviewIframe = ({
  src,
  title,
  device,
  ref,
}: TDraftPreviewIframeProps) => (
  <iframe
    ref={ref}
    title={title}
    src={src}
    className={draftPreviewIframeVariants()}
    style={{ height: PREVIEW_DEVICE_HEIGHT[device] }}
  />
);
