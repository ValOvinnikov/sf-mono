import { createContext } from 'react';

export const ModuleSectionUsesContext = createContext<Record<string, number>>(
  {},
);
