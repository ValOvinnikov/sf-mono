'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';
import { Alert } from '@platform/components/shared/alert';
import { Button } from '@platform/components/shared/button';
import { Dialog } from '@platform/components/shared/dialog';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { BUTTON_VARIANT } from '@platform/constants/button';
import {
  RICH_TEXT_LINK_HEALTH,
  RICH_TEXT_LINK_TARGET,
} from '@platform/constants/rich-text-link';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import { ALERT_TYPE } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { values } from 'remeda';

import { RichTextLinkCookieNote } from './components/cookie-note/rich-text-link-cookie-note';
import { RichTextLinkDialogFooter } from './components/footer/rich-text-link-dialog-footer';
import { RichTextLinkPanel } from './components/panel/rich-text-link-panel';
import {
  type TLinkDialogRequest,
  useLinkAnnotation,
} from './use-link-annotation';
import { useLinkDialogForm } from './use-link-dialog-form';

const { LINK_REF, COOKIE_PREFERENCES_LINK } = PORTABLE_TEXT_BLOCK_TYPE;

export type TRichTextLinkDialogProps = {
  request: TLinkDialogRequest;
  canLinkCookieSettings: boolean;
};

export const RichTextLinkDialog = ({
  request,
  canLinkCookieSettings,
}: TRichTextLinkDialogProps) => {
  const t = useTranslations('contentEditor.richText.link');
  const { tenantId, closeDialog, linkOf, healthOf, rememberLink } =
    useRichTextLinks();
  const { annotation, linkTo, linkToCookieSettings, removeLink, returnToText } =
    useLinkAnnotation(request);
  const linkId =
    annotation?._type === LINK_REF
      ? readReferenceId(annotation.link)
      : undefined;
  const [isCookieMode, setIsCookieMode] = useState(
    annotation?._type === COOKIE_PREFERENCES_LINK,
  );
  const health =
    annotation?._type === LINK_REF
      ? healthOf(linkId)
      : RICH_TEXT_LINK_HEALTH.LIVE;
  const form = useLinkDialogForm({
    tenantId,
    link: linkOf(linkId),
    onLinked: (link) => {
      rememberLink(link);
      linkTo(link.id);
      closeDialog();
    },
  });
  const { target, setTarget, isPending, hasFailed } = form;

  const finish = (change: () => void) => {
    change();
    closeDialog();
  };

  return (
    <Dialog
      isOpen={true}
      onOpenChange={(isOpen) => !isOpen && finish(returnToText)}
      isPending={isPending}
      heading={{ title: t('link'), closeLabel: t('close') }}
      popup={{ isPhoneSheet: true }}
      footer={
        <RichTextLinkDialogFooter
          onRemove={annotation && (() => finish(removeLink))}
          onCancel={() => finish(returnToText)}
          onSave={isCookieMode ? () => finish(linkToCookieSettings) : form.save}
          isPending={isPending}
          canSave={isCookieMode || form.canSave}
        />
      }
    >
      {health !== RICH_TEXT_LINK_HEALTH.LIVE && (
        <Alert type={ALERT_TYPE.WARNING} description={t(`broken.${health}`)} />
      )}
      {isCookieMode ? (
        <RichTextLinkCookieNote
          onLinkElsewhere={() => setIsCookieMode(false)}
        />
      ) : (
        <>
          <SegmentedControl
            options={values(RICH_TEXT_LINK_TARGET).map((value) => ({
              value,
              label: t(`targets.${value}`),
            }))}
            value={target}
            onChange={setTarget}
            aria={{ label: t('linkTo') }}
            layout={SEGMENTED_LAYOUT.STRIP}
          />
          <RichTextLinkPanel tenantId={tenantId} form={form} />
          {canLinkCookieSettings && (
            <Button
              variant={BUTTON_VARIANT.LINK}
              onClick={() => finish(linkToCookieSettings)}
            >
              {t('cookieInstead')}
            </Button>
          )}
        </>
      )}
      {hasFailed && <Alert type={ALERT_TYPE.ERROR} title={t('saveFailed')} />}
    </Dialog>
  );
};
