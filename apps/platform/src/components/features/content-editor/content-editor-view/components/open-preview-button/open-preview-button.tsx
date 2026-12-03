import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

type TOpenPreviewButtonProps = {
  href: string;
};

export const OpenPreviewButton = ({ href }: TOpenPreviewButtonProps) => {
  const t = useTranslations('contentEditor');

  return (
    <ExternalLinkButton
      href={href}
      variant={BUTTON_VARIANT.SECONDARY}
      size={SIZE.LG}
    >
      {t('openPreview')}
    </ExternalLinkButton>
  );
};
