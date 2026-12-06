import {
  CONTENT_DRAFT_SAVE_STATE,
  type TContentDraftSaveState,
} from '@platform/constants/content-draft-save';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { latestDate } from '@platform/utils/latest-date/latest-date';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';
import { createContext, useContext } from 'react';
import { sumBy } from 'remeda';

export type TGroupedDraftSave = {
  state: TContentDraftSaveState;
  savedAt: TMaybeUndefined<Date>;
  changeCount: number;
  isStuck: boolean;
  saveNow: () => Promise<boolean>;
};

export type TGroupedDocument = {
  flush: () => Promise<TMaybeUndefined<number>>;
  settlePublished: (revision: number) => void;
  noteChangedElsewhere: (values: TReasonValues) => void;
};

export type TDraftSaveGroup = {
  combined: TGroupedDraftSave;
  statuses: Readonly<Record<string, TContentDocumentStatus>>;
  documents: Readonly<Record<string, TGroupedDocument>>;
  report: (
    id: string,
    save: TGroupedDraftSave,
    status: TContentDocumentStatus,
    document: TGroupedDocument,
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
  savedAt: latestDate(saves.map(({ savedAt }) => savedAt)),
  changeCount: sumBy(saves, ({ changeCount }) => changeCount),
  isStuck: saves.some(({ isStuck }) => isStuck),
  saveNow: async () =>
    (await Promise.all(saves.map((save) => save.saveNow()))).every(Boolean),
});

export const ensureSaved = async ({ state, saveNow }: TGroupedDraftSave) =>
  state === CONTENT_DRAFT_SAVE_STATE.SAVED || saveNow();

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
