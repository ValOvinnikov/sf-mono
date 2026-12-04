import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

import { templateHeroEmptyVariants } from './template-hero-empty-variants';

type TTemplateHeroEmptyProps = {
  kindPlural: string;
  onChoose: TMaybeUndefined<() => void>;
};

export const TemplateHeroEmpty = ({
  kindPlural,
  onChoose,
}: TTemplateHeroEmptyProps) => {
  const t = useTranslations('templateEditor');

  return (
    <div className={templateHeroEmptyVariants()}>
      <Text variant="meta">{t('noHero', { kindPlural })}</Text>
      {onChoose && (
        <Button
          size={SIZE.XS}
          variant={BUTTON_VARIANT.SECONDARY}
          onClick={onChoose}
        >
          {t('chooseHero')}
        </Button>
      )}
    </div>
  );
};
