import {
  startsWithContentPath,
  toContentPathKey,
} from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import { useState } from 'react';

export const useLeftFields = (saveNow: () => Promise<boolean>) => {
  const [leftPaths, setLeftPaths] = useState<ReadonlySet<string>>(new Set());
  const [revealedPaths, setRevealedPaths] = useState<readonly TContentPath[]>(
    [],
  );

  return {
    isFieldLeft: (path: TContentPath) =>
      leftPaths.has(toContentPathKey(path)) ||
      revealedPaths.some((prefix) => startsWithContentPath(path, prefix)),
    markFieldLeft: (path: TContentPath) => {
      setLeftPaths((current) => new Set(current).add(toContentPathKey(path)));
      void saveNow();
    },
    revealProblemsUnder: (path: TContentPath) =>
      setRevealedPaths((current) => [...current, path]),
  };
};
