import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export const PreviewBasePathContext =
  createContext<TMaybeUndefined<string>>(undefined);
