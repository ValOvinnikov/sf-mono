'use client';

import { createContext, useContext } from 'react';

const ToolbarLayoutContext = createContext({ isCompact: false });

export const ToolbarLayoutProvider = ToolbarLayoutContext.Provider;

export const useToolbarLayout = () => useContext(ToolbarLayoutContext);
