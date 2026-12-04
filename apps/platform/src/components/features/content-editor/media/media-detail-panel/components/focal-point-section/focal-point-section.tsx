'use client';

import { FocalPointControl } from '@platform/components/features/content-editor/fields/focal-point-control';
import { useAssetAutosaveContext } from '@platform/components/features/content-editor/media/media-detail-panel/asset-autosave-provider';
import { FormField } from '@platform/components/shared/form-field';
import { MEDIA_ASSET_CHANGE } from '@platform/constants/media';
import type { TMediaImageDetails } from '@platform/server/content/media/media-library-shapes';
import { mediaFocalPoint } from '@platform/utils/media-focal-point/media-focal-point';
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
  const [focalPoint, setFocalPoint] = useState(() => mediaFocalPoint(image));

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
