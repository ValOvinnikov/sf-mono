import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { Ref } from 'react';

import { imageFieldActionsVariants } from './image-field-actions-variants';

export type TImageFieldActionsProps = {
  label: string;
  hasImage: boolean;
  canFocus: boolean;
  canRemove: boolean;
  chooseRef: Ref<HTMLButtonElement>;
  on: { choose: () => void; focalPoint: () => void; remove: () => void };
};

export const ImageFieldActions = ({
  label,
  hasImage,
  canFocus,
  canRemove,
  chooseRef,
  on,
}: TImageFieldActionsProps) => {
  const t = useTranslations('contentEditor.imageField');
  const field = { field: label };

  return (
    <div className={imageFieldActionsVariants()}>
      <Button
        ref={chooseRef}
        size={hasImage ? SIZE.XS : SIZE.SM}
        variant={BUTTON_VARIANT.SECONDARY}
        aria-label={t(hasImage ? 'replaceNamed' : 'chooseNamed', field)}
        onClick={on.choose}
      >
        {t(hasImage ? 'replace' : 'choose')}
      </Button>
      {hasImage && canFocus && (
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.SECONDARY}
          aria-label={t('focalPointNamed', field)}
          onClick={on.focalPoint}
        >
          {t('focalPoint')}
        </Button>
      )}
      {hasImage && canRemove && (
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.GHOST}
          aria-label={t('removeNamed', field)}
          onClick={on.remove}
        >
          {t('remove')}
        </Button>
      )}
    </div>
  );
};
