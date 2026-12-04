'use client';

import { FocalPointControl } from '@platform/components/features/content-editor/fields/focal-point-control';
import { useAssetAutosaveContext } from '@platform/components/features/content-editor/media/media-detail-panel/asset-autosave-provider';
import { FormField } from '@platform/components/shared/form-field';
import { MEDIA_ASSET_CHANGE } from '@platform/constants/media';
import type { TMediaImageDetails } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { isNull } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TFocalPointSectionProps = {
  image: TMediaImageDetails;
  isReadOnly: boolean;
};

export const FocalPointSection = ({
  image,
  isReadOnly,
}: TFocalPointSectionProps) => {
  const t = useTranslations('contentEditor.focalPoint');
  const { noteChange } = useAssetAutosaveContext();
  const { focalX, focalY } = image;
  const [focalPoint, setFocalPoint] = useState<TMaybeUndefined<TFocalPoint>>(
    isNull(focalX) || isNull(focalY) ? undefined : { x: focalX, y: focalY },
  );

  return (
    <FormField
      label={t('label')}
      hint={t('hint')}
      control={{ hasOwnAccessibleName: true }}
    >
      <FocalPointControl
        image={image}
        focalPoint={focalPoint}
        onChange={(point) => {
          setFocalPoint(point);
          noteChange(MEDIA_ASSET_CHANGE.FOCAL_POINT, point);
        }}
        isReadOnly={isReadOnly}
      />
    </FormField>
  );
};
