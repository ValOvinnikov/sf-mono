'use client';

import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

type TContentFieldWrite = (path: TContentPath, value: unknown) => void;

export const ContentFieldWriteContext =
  createContext<TMaybeUndefined<TContentFieldWrite>>(undefined);
