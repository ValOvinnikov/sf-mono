'use client';

import type { TLoadTemplateModulePages } from '@platform/server/content/load-template-module-pages-action';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useState } from 'react';

import {
  NO_TEMPLATE_MODULE_PAGES,
  type TTemplateModulePages,
} from './template-module-pages';

export type TTemplateModulePagesById = Record<string, TTemplateModulePages>;

export const useTemplateModulePages = (
  templateId: TMaybeUndefined<string>,
  initial: TTemplateModulePagesById,
  load: TLoadTemplateModulePages,
): TTemplateModulePages => {
  const [loaded, setLoaded] = useState<TTemplateModulePagesById>({});
  const current = templateId
    ? (initial[templateId] ?? loaded[templateId])
    : undefined;

  useEffect(() => {
    if (!templateId || current) return;

    let isCurrent = true;
    void load(templateId)
      .catch(() => undefined)
      .then((pages) => {
        if (isCurrent && pages) {
          setLoaded((previous) => ({ ...previous, [templateId]: pages }));
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [templateId, current, load]);

  return current ?? NO_TEMPLATE_MODULE_PAGES;
};
