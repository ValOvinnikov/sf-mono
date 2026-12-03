import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { imageFieldActionsVariants } from './image-field-actions-variants';

export type TImageFieldActionsProps = {
  label: string;
  hasImage: boolean;
  canFocus: boolean;
  canRemove: boolean;
  onChoose: () => void;
  onFocalPoint: () => void;
  onRemove: () => void;
};

export const ImageFieldActions = ({
  label,
  hasImage,
  canFocus,
  canRemove,
  onChoose,
  onFocalPoint,
  onRemove,
}: TImageFieldActionsProps) => {
  const t = useTranslations('contentEditor.imageField');
  const field = { field: label };

  if (!hasImage) {
    return (
      <Button
        size={SIZE.SM}
        variant={BUTTON_VARIANT.SECONDARY}
        aria-label={t('chooseNamed', field)}
        onClick={onChoose}
      >
        {t('choose')}
      </Button>
    );
  }

  return (
    <div className={imageFieldActionsVariants()}>
      <Button
        size={SIZE.XS}
        variant={BUTTON_VARIANT.SECONDARY}
        aria-label={t('replaceNamed', field)}
        onClick={onChoose}
      >
        {t('replace')}
      </Button>
      {canFocus && (
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.SECONDARY}
          aria-label={t('focalPointNamed', field)}
          onClick={onFocalPoint}
        >
          {t('focalPoint')}
        </Button>
      )}
      {canRemove && (
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.GHOST}
          aria-label={t('removeNamed', field)}
          onClick={onRemove}
        >
          {t('remove')}
        </Button>
      )}
    </div>
  );
};
