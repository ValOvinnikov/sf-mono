import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export const ParentMemberTitleContext =
  createContext<TMaybeUndefined<string>>(undefined);
