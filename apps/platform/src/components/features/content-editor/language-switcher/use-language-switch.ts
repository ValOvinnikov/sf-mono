import { useRouter } from '@platform/i18n/navigation';
import { useHrefInContentLanguage } from '@platform/utils/use-href-in-content-language/use-href-in-content-language';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useTransition } from 'react';

export const useLanguageSwitch = () => {
  const router = useRouter();
  const hrefIn = useHrefInContentLanguage();
  const [isPending, startTransition] = useTransition();

  const choose = (
    language: TLocaleIsoCode,
    defaultLanguage: TLocaleIsoCode,
  ) => {
    startTransition(() => {
      router.replace(hrefIn(language, defaultLanguage));
    });
  };

  return { isPending, choose };
};
