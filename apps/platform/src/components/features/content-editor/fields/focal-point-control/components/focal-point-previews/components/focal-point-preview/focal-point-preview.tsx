import { Text } from '@platform/components/shared/text';
import { LG_BREAKPOINT_PX } from '@platform/constants/breakpoint';
import {
  FOCAL_POINT_PREVIEW,
  type TFocalPointPreview,
} from '@platform/constants/focal-point';
import { MEDIA_PANEL_VIEWPORT_PERCENT } from '@platform/constants/media';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { keys } from 'remeda';

import { focalPointPreviewVariants } from './focal-point-preview-variants';

const PREVIEW_COUNT = keys(FOCAL_POINT_PREVIEW).length;
const PREVIEW_SIZES = `(min-width: ${LG_BREAKPOINT_PX}px) ${Math.ceil(MEDIA_PANEL_VIEWPORT_PERCENT / PREVIEW_COUNT)}vw, ${Math.ceil(100 / PREVIEW_COUNT)}vw`;

export type TFocalPointPreviewProps = {
  kind: TFocalPointPreview;
  url: string;
  isSvg: boolean;
  position: string;
};

export const FocalPointPreview = ({
  kind,
  url,
  isSvg,
  position,
}: TFocalPointPreviewProps) => {
  const t = useTranslations('contentEditor.focalPoint.previews');
  const { root, box, image } = focalPointPreviewVariants({ kind });

  return (
    <div className={root()}>
      <span className={box()}>
        <Image
          src={url}
          alt=""
          fill={true}
          sizes={PREVIEW_SIZES}
          className={image()}
          style={{ objectPosition: position }}
          unoptimized={isSvg}
        />
      </span>
      <Text variant="meta" as="span">
        {t(kind)}
      </Text>
    </div>
  );
};
