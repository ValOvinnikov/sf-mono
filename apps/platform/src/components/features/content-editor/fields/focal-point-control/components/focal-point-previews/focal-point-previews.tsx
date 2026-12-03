import { Text } from '@platform/components/shared/text';
import {
  FOCAL_POINT_PREVIEW,
  FOCAL_POINT_PREVIEWS_TEST_ID,
} from '@platform/constants/focal-point';
import { useTranslations } from 'next-intl';
import { values } from 'remeda';

import { FocalPointPreview } from './components/focal-point-preview/focal-point-preview';
import { focalPointPreviewsVariants } from './focal-point-previews-variants';

const PREVIEWS = values(FOCAL_POINT_PREVIEW);

export type TFocalPointPreviewsProps = {
  url: string;
  isSvg: boolean;
  position: string;
};

export const FocalPointPreviews = ({
  url,
  isSvg,
  position,
}: TFocalPointPreviewsProps) => {
  const t = useTranslations('contentEditor.focalPoint');
  const { root, row } = focalPointPreviewsVariants();

  return (
    <div className={root()} aria-hidden={true}>
      <Text variant="meta">{t('howItCrops')}</Text>
      <div className={row()} data-testid={FOCAL_POINT_PREVIEWS_TEST_ID}>
        {PREVIEWS.map((kind) => (
          <FocalPointPreview
            key={kind}
            kind={kind}
            url={url}
            isSvg={isSvg}
            position={position}
          />
        ))}
      </div>
    </div>
  );
};
