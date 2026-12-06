'use client';

import type { TModuleSectionPanel } from '@platform/components/features/content-editor/fields/module-sections-field';
import { CONTENT_EDITOR_SEARCH_PARAM } from '@platform/constants/content-editor-search-param';
import { replaceSearchParam } from '@platform/utils/replace-search-param/replace-search-param';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

export const useModulePanelAddress = (): TModuleSectionPanel & {
  revealPath: TMaybeUndefined<TContentPath>;
} => {
  const linkedKey =
    useSearchParams()?.get(CONTENT_EDITOR_SEARCH_PARAM.MODULE) ?? undefined;
  const [openKey, setOpenKey] = useState(linkedKey);
  const [revealPath, setRevealPath] = useState<TMaybeUndefined<TContentPath>>();

  return {
    openKey,
    revealPath,
    open: (key, path) => {
      setOpenKey(key);
      setRevealPath(path);
      replaceSearchParam(CONTENT_EDITOR_SEARCH_PARAM.MODULE, key);
    },
  };
};
