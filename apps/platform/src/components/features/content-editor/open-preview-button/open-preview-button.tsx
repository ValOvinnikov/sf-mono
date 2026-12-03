import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';

type TOpenPreviewButtonProps = IWithChildren & {
  href: string;
};

export const OpenPreviewButton = ({
  href,
  children,
}: TOpenPreviewButtonProps) => (
  <ExternalLinkButton
    href={href}
    variant={BUTTON_VARIANT.SECONDARY}
    size={SIZE.LG}
  >
    {children}
  </ExternalLinkButton>
);
