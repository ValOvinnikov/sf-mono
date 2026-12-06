import { withHrefSearchParam } from '@platform/utils/href-search-param/href-search-param';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const replaceSearchParam = (
  name: string,
  value: TMaybeUndefined<string>,
) => {
  window.history.replaceState(
    null,
    '',
    withHrefSearchParam(window.location.href, name, value),
  );
};
