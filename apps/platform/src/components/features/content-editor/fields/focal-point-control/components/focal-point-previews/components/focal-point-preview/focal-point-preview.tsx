import { Text } from '@platform/components/shared/text';
import type { TFocalPointPreview } from '@platform/constants/focal-point';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { focalPointPreviewVariants } from './focal-point-preview-variants';

const PREVIEW_SIZES = '96px';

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
