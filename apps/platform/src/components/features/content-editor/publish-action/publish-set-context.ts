import type { TPublishSetActions } from '@platform/server/content/publish-set/publish-set-types';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export const PublishSetContext =
  createContext<TMaybeUndefined<TPublishSetActions>>(undefined);

export const usePublishSet = (): TMaybeUndefined<TPublishSetActions> =>
  useContext(PublishSetContext);
