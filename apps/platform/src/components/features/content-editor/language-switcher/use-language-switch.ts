import { usePathname, useRouter } from '@platform/i18n/navigation';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

export const useLanguageSwitch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const choose = (
    language: TLocaleIsoCode,
    defaultLanguage: TLocaleIsoCode,
  ) => {
    const query = searchParams.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    startTransition(() => {
      router.replace(
        withContentLanguageParam(
          href,
          contentLanguageTag({ current: language, defaultLanguage }),
        ),
      );
    });
  };

  return { isPending, choose };
};
