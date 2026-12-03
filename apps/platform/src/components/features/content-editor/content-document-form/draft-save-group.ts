import {
  CONTENT_DRAFT_SAVE_STATE,
  type TContentDraftSaveState,
} from '@platform/constants/content-draft-save';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';
import { firstBy, sumBy } from 'remeda';

export type TGroupedDraftSave = {
  state: TContentDraftSaveState;
  savedAt: TMaybeUndefined<Date>;
  changeCount: number;
  isStuck: boolean;
  saveNow: () => Promise<boolean>;
};

export type TDraftSaveGroup = {
  combined: TGroupedDraftSave;
  statuses: Readonly<Record<string, TContentDocumentStatus>>;
  report: (
    id: string,
    save: TGroupedDraftSave,
    status: TContentDocumentStatus,
  ) => void;
  leave: (id: string) => void;
};

const STATE_PRECEDENCE: readonly TContentDraftSaveState[] = [
  CONTENT_DRAFT_SAVE_STATE.SAVING,
  CONTENT_DRAFT_SAVE_STATE.FAILED,
  CONTENT_DRAFT_SAVE_STATE.UNSAVED,
];

export const combineDraftSaves = (
  saves: readonly TGroupedDraftSave[],
): TGroupedDraftSave => ({
  state:
    STATE_PRECEDENCE.find((state) =>
      saves.some((save) => save.state === state),
    ) ?? CONTENT_DRAFT_SAVE_STATE.SAVED,
  savedAt: firstBy(
    saves.flatMap(({ savedAt }) => (savedAt ? [savedAt] : [])),
    [(savedAt) => savedAt.getTime(), 'desc'],
  ),
  changeCount: sumBy(saves, ({ changeCount }) => changeCount),
  isStuck: saves.some(({ isStuck }) => isStuck),
  saveNow: async () =>
    (await Promise.all(saves.map((save) => save.saveNow()))).every(Boolean),
});

export const DraftSaveGroupContext =
  createContext<TMaybeUndefined<TDraftSaveGroup>>(undefined);

export const useEditorDraftSave = (): TDraftSaveGroup => {
  const group = useContext(DraftSaveGroupContext);

  if (!group) {
    throw new Error(
      'useEditorDraftSave must be used within ContentDocumentFormProvider',
    );
  }

  return group;
};
