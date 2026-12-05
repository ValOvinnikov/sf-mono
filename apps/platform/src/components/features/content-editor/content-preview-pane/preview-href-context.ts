import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export const PreviewHrefContext =
  createContext<TMaybeUndefined<string>>(undefined);
