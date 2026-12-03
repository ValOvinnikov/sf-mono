import { useRouter } from '@platform/i18n/navigation';
import { useTransition } from 'react';

export const useListNavigation = <TQuery extends { page: number }>(
  query: TQuery,
  toHref: (query: TQuery) => string,
) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const hrefWith = (changes: Partial<TQuery>) =>
    toHref({ ...query, page: 1, ...changes });

  const navigate = (changes: Partial<TQuery>, onStart?: () => void) => {
    startTransition(() => {
      onStart?.();
      router.push(hrefWith(changes));
    });
  };

  const navigateInPlace = (changes: Partial<TQuery>) => {
    startTransition(() => {
      router.replace(hrefWith(changes));
    });
  };

  return { isPending, navigate, navigateInPlace };
};
