'use client';

import type {
  TContentPath,
  TContentProblem,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export type TReturnedProblems = {
  problems: readonly TContentProblem[];
  show: (problems: readonly TContentProblem[]) => void;
  clearAt: (path: TContentPath) => void;
  prefixOf: (documentId: string) => TMaybeUndefined<TContentPath>;
  alertId: string;
};

export const ReturnedProblemsContext =
  createContext<TMaybeUndefined<TReturnedProblems>>(undefined);
