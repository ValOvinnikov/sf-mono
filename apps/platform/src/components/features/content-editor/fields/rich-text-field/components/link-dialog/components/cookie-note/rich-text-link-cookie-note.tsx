'use client';

import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useTranslations } from 'next-intl';

export type TRichTextLinkCookieNoteProps = {
  onLinkElsewhere: () => void;
};

export const RichTextLinkCookieNote = ({
  onLinkElsewhere,
}: TRichTextLinkCookieNoteProps) => {
  const t = useTranslations('contentEditor.richText.link');

  return (
    <>
      <Text>{t('opensCookieSettings')}</Text>
      <Button variant={BUTTON_VARIANT.LINK} onClick={onLinkElsewhere}>
        {t('pageOrAddressInstead')}
      </Button>
    </>
  );
};
