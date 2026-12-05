'use client';

import { Dialog } from '@base-ui/react/dialog';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import type { Ref } from 'react';

export type TLookFullscreenButtonProps = {
  handle: Dialog.Handle<unknown>;
  triggerRef: Ref<HTMLButtonElement>;
};

export const LookFullscreenButton = ({
  handle,
  triggerRef,
}: TLookFullscreenButtonProps) => {
  const t = useTranslations('lookFullscreen');

  return (
    <IconSoloControl
      control={<Dialog.Trigger ref={triggerRef} handle={handle} />}
      // eslint-disable-next-line shinefold-touched/prefer-shared-constant -- a message key, not STRIPE_INVOICE_STATUS.OPEN
      ariaLabel={t('open')}
      icon={ICONS.MAXIMIZE}
      tooltip={{ isEndAligned: true }}
    />
  );
};
