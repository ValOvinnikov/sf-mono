'use client';

import { Alert } from '@platform/components/shared/alert';
import { UpgradeLinkButton } from '@platform/components/shared/upgrade-link-button';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

export const KeptLanguageNotice = () => {
  const t = useTranslations('contentLanguage');
  const tLanguage = useTranslations('languageNames');
  const tStorage = useTranslations('contentEditor.media.storage');
  const state = useContentLanguage();

  if (!state || state.live.includes(state.current)) {
    return null;
  }

  const language = tLanguage(state.current);

  return (
    <Alert
      type={ALERT_TYPE.WARNING}
      role="note"
      title={t('keptTitle', { language })}
      description={t('keptDescription', { language })}
      action={
        state.canUpgrade && (
          <UpgradeLinkButton>{tStorage('seePlans')}</UpgradeLinkButton>
        )
      }
    />
  );
};
