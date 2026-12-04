'use client';

import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TSlashMenu = {
  blockKey: string;
  query: string;
  highlighted: number;
  anchor: { top: number; left: number };
};

export type TInsertChoice = {
  insert: TRichTextInsert;
  isSlashCommand: boolean;
};

export type TRichTextInsertsContext = {
  inserts: readonly TRichTextInsert[];
  fieldPath: TContentPath;
  isReadOnly: boolean;
  canOpenForms: boolean;
  openKey: TMaybeUndefined<string>;
  setOpenKey: (key: TMaybeUndefined<string>) => void;
  slashMenu: TMaybeUndefined<TSlashMenu>;
  setSlashMenu: (menu: TMaybeUndefined<TSlashMenu>) => void;
  slashMenuId: string;
  choice: TMaybeUndefined<TInsertChoice>;
  setChoice: (choice: TMaybeUndefined<TInsertChoice>) => void;
};

export const RichTextInsertsContext =
  createContext<TMaybeUndefined<TRichTextInsertsContext>>(undefined);

export const slashMenuItemId = (menuId: string, index: number) =>
  `${menuId}-${index}`;

export const useRichTextInsertsContext = (): TRichTextInsertsContext => {
  const value = useContext(RichTextInsertsContext);

  if (!value) {
    throw new Error(
      'useRichTextInsertsContext must be used within RichTextInsertsContext',
    );
  }

  return value;
};
