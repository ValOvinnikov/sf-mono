import { Text } from '@platform/components/shared/text';
import {
  FOCAL_POINT_PREVIEW,
  type TFocalPointPreview,
} from '@platform/constants/focal-point';
import { MEDIA_PANEL_WIDTH_PX } from '@platform/constants/media';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { keys } from 'remeda';

import { focalPointPreviewVariants } from './focal-point-preview-variants';

const PREVIEW_SIZES = `${Math.ceil(MEDIA_PANEL_WIDTH_PX / keys(FOCAL_POINT_PREVIEW).length)}px`;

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
