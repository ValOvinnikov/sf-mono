'use client';

import { Popover } from '@base-ui/react/popover';
import { RichTextLinkAddress } from '@platform/components/features/content-editor/fields/rich-text-field/components/link-address/rich-text-link-address';
import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import type { TLinkCardTarget } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/use-link-card';
import { Button } from '@platform/components/shared/button';
import { ExternalLinkButton } from '@platform/components/shared/external-link-button';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { richTextLinkCardVariants } from './rich-text-link-card-variants';
import { useLinkCardActions } from './use-link-card-actions';
import { useLinkCardDetails } from './use-link-card-details';

type TRichTextLinkCardProps = {
  target: TLinkCardTarget;
  container: HTMLElement;
};

const ACTION_STYLE = {
  variant: BUTTON_VARIANT.SECONDARY,
  size: SIZE.SM,
  focusGround: FOCUS_RING_GROUND.POPOVER,
};

export const RichTextLinkCard = ({
  target,
  container,
}: TRichTextLinkCardProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const { holdCard, pointAway } = useRichTextLinks();
  const { name, address, href, opensInNewTab, warning } =
    useLinkCardDetails(target);
  const { popupRef, edit, close } = useLinkCardActions(target);
  const { positioner, popup: surface } = menuSurfaceVariants();
  const styles = richTextLinkCardVariants();
  const { element, isReadOnly } = target;

  return (
    <Popover.Root
      open={true}
      onOpenChange={(isOpen, { event }) => {
        if (!isOpen) close(event);
      }}
    >
      <Popover.Portal container={container}>
        <Popover.Positioner
          anchor={element}
          side="bottom"
          align="start"
          sideOffset={MENU_SIDE_OFFSET}
          positionMethod="fixed"
          className={positioner()}
        >
          <Popover.Popup
            ref={popupRef}
            aria-label={name ? undefined : t('link')}
            initialFocus={false}
            finalFocus={false}
            onPointerEnter={holdCard}
            onPointerLeave={pointAway}
            className={surface({ class: styles.popup() })}
          >
            {name && (
              <Popover.Title render={<span />} className={styles.name()}>
                {name}
              </Popover.Title>
            )}
            {address && <RichTextLinkAddress address={address} />}
            {opensInNewTab && (
              <span className={styles.note()}>{t('card.opensInNewTab')}</span>
            )}
            {warning && <span className={styles.warning()}>{warning}</span>}
            <span className={styles.actions()}>
              {href && (
                <ExternalLinkButton href={href} {...ACTION_STYLE}>
                  {t('card.openDestination')}
                </ExternalLinkButton>
              )}
              {!isReadOnly && (
                <Button onClick={edit} {...ACTION_STYLE}>
                  {t('card.editLink')}
                </Button>
              )}
            </span>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
