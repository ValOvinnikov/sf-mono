import { useRouter } from '@platform/i18n/navigation';
import { useTransition, type TransitionStartFunction } from 'react';

export const useListNavigation = <TQuery extends { page?: number }>(
  query: TQuery,
  toHref: (query: TQuery) => string,
  startTransition?: TransitionStartFunction,
) => {
  const router = useRouter();
  const [isPending, startOwnTransition] = useTransition();
  const start = startTransition ?? startOwnTransition;
  const hrefWith = (changes: Partial<TQuery>) =>
    toHref({ ...query, page: 1, ...changes });

  const navigate = (changes: Partial<TQuery>, onStart?: () => void) => {
    start(() => {
      onStart?.();
      router.push(hrefWith(changes));
    });
  };

  const navigateInPlace = (changes: Partial<TQuery>) => {
    start(() => {
      router.replace(hrefWith(changes));
    });
  };

  return { isPending, navigate, navigateInPlace };
};
