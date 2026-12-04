import { usePathname, useRouter } from '@platform/i18n/navigation';
import { withContentLanguageParam } from '@platform/utils/content-language-param/content-language-param';
import type { TLocaleBcp47Tag } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useSearchParams } from 'next/navigation';
import { useTransition } from 'react';

export const useLanguageSwitch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const choose = (tag: TMaybeUndefined<TLocaleBcp47Tag>) => {
    const query = searchParams.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    startTransition(() => {
      router.replace(withContentLanguageParam(href, tag));
    });
  };

  return { isPending, choose };
};
