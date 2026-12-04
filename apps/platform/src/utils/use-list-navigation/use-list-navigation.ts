import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { useRouter } from '@platform/i18n/navigation';
import { useTransition } from 'react';

export const useListNavigation = <TQuery extends { page: number }>(
  query: TQuery,
  toHref: (query: TQuery) => string,
) => {
  const router = useRouter();
  const shell = useDataTableShellLoading();
  const [isOwnPending, startOwnTransition] = useTransition();
  const startTransition = shell?.startTransition ?? startOwnTransition;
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

  return {
    isPending: shell?.isLoading ?? isOwnPending,
    navigate,
    navigateInPlace,
  };
};
