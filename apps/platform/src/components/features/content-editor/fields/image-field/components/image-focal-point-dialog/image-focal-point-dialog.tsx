'use client';

import { FocalPointControl } from '@platform/components/features/content-editor/fields/focal-point-control';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { mediaFocalPoint } from '@platform/utils/media-focal-point/media-focal-point';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export type TImageFocalPointDialogProps = {
  image: TMediaTile;
  ownPoint: TMaybeUndefined<TFocalPoint>;
  onClose: () => void;
  onDone: (point: TMaybeUndefined<TFocalPoint>) => void;
};

export const ImageFocalPointDialog = ({
  image,
  ownPoint,
  onClose,
  onDone,
}: TImageFocalPointDialogProps) => {
  const t = useTranslations('contentEditor.imageField');
  const [point, setPoint] = useState(ownPoint);

  const finish = (nextPoint: TMaybeUndefined<TFocalPoint>) => {
    onDone(nextPoint);
    onClose();
  };

  return (
    <Dialog
      isOpen={true}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      heading={{ title: t('focalPointTitle') }}
      footer={
        <>
          {ownPoint && (
            <Button
              variant={BUTTON_VARIANT.SECONDARY}
              onClick={() => finish(undefined)}
            >
              {t('useImageFocalPoint')}
            </Button>
          )}
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            onClick={() => finish(point)}
          >
            {t('done')}
          </Button>
        </>
      }
    >
      <FocalPointControl
        image={image}
        focalPoint={point ?? mediaFocalPoint(image)}
        onChange={setPoint}
      />
    </Dialog>
  );
};
