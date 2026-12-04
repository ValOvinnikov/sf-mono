'use client';

import { useRevealOpen } from '@platform/components/features/content-editor/content-document-form';
import { offeredRichTextInserts } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/registry';
import {
  isMemberSegment,
  startsWithContentPath,
} from '@platform/utils/content-path/content-path';
import type { TContentPath } from '@shinefold/config/content-model';
import { useId, useMemo, useState } from 'react';

import type {
  TInsertChoice,
  TRichTextInsertsContext,
  TSlashMenu,
} from './rich-text-inserts-context';

type TRichTextInsertsScope = {
  embeds: readonly string[];
  fieldPath: TContentPath;
  isReadOnly: boolean;
  canOpenForms: boolean;
};

export const useRichTextInserts = ({
  embeds,
  fieldPath,
  isReadOnly,
  canOpenForms,
}: TRichTextInsertsScope): TRichTextInsertsContext => {
  const slashMenuId = useId();
  const [openKey, setOpenKey] = useState<string>();
  const [slashMenu, setSlashMenu] = useState<TSlashMenu>();
  const [choice, setChoice] = useState<TInsertChoice>();
  const inserts = useMemo(
    () =>
      offeredRichTextInserts(embeds).filter(
        ({ Form }) => canOpenForms || !Form,
      ),
    [embeds, canOpenForms],
  );

  useRevealOpen((revealed) => {
    const segment = revealed[fieldPath.length];

    if (
      segment &&
      isMemberSegment(segment) &&
      startsWithContentPath(revealed, fieldPath)
    ) {
      setOpenKey(segment._key);
    }
  });

  return {
    inserts: isReadOnly ? [] : inserts,
    fieldPath,
    isReadOnly,
    canOpenForms,
    openKey,
    setOpenKey,
    slashMenu,
    setSlashMenu,
    slashMenuId,
    choice,
    setChoice,
  };
};
