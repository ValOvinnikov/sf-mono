import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export const ModuleSectionFocusContext = createContext<
  (moduleId: TMaybeUndefined<string>) => void
>(() => undefined);
