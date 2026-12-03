import { useRouter } from '@platform/i18n/navigation';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { useTransition } from 'react';

export const useMediaListNavigation = (
  basePath: string,
  listQuery: TMediaListQuery,
) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = (
    changes: Partial<TMediaListQuery>,
    onStart?: () => void,
  ) => {
    startTransition(() => {
      onStart?.();
      router.push(
        mediaListHref(basePath, { ...listQuery, page: 1, ...changes }),
      );
    });
  };

  return { isPending, navigate };
};
