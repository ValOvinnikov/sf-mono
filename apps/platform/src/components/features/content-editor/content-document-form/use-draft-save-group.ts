import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { countChangedFields } from '@platform/utils/count-changed-fields/count-changed-fields';
import type { TContentDocument } from '@shinefold/config/types';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { omit, values } from 'remeda';

import {
  combineDraftSaves,
  type TDraftSaveGroup,
  type TGroupedDraftSave,
  DraftSaveGroupContext,
} from './draft-save-group';
import type { useDraftAutosave } from './use-draft-autosave';

type TDraftSaveGroupMember = {
  draftSave: ReturnType<typeof useDraftAutosave>;
  document: TContentDocument;
  status: TContentDocumentStatus;
};

const ownDraftSave = ({
  draftSave: { state, savedAt, savedDocument, changedElsewhere, saveNow },
  document,
}: TDraftSaveGroupMember): TGroupedDraftSave => ({
  state,
  savedAt,
  changeCount:
    state === CONTENT_DRAFT_SAVE_STATE.SAVED
      ? 0
      : Math.max(1, countChangedFields(savedDocument, document)),
  isStuck:
    state === CONTENT_DRAFT_SAVE_STATE.FAILED || Boolean(changedElsewhere),
  saveNow,
});

export const useDraftSaveGroup = (member: TDraftSaveGroupMember) => {
  const own = ownDraftSave(member);
  const {
    document: { _id: id },
    status,
  } = member;
  const parent = useContext(DraftSaveGroupContext);
  const [members, setMembers] = useState<Record<string, TGroupedDraftSave>>({});
  const [statuses, setStatuses] = useState<
    Record<string, TContentDocumentStatus>
  >({});
  const saveNowRef = useRef(own.saveNow);
  const { state, savedAt, changeCount, isStuck } = own;
  const report = parent?.report;
  const leave = parent?.leave;

  useEffect(() => {
    saveNowRef.current = own.saveNow;
  });

  useEffect(() => {
    report?.(
      id,
      {
        state,
        savedAt,
        changeCount,
        isStuck,
        saveNow: () => saveNowRef.current(),
      },
      status,
    );
  }, [report, id, state, savedAt, changeCount, isStuck, status]);

  useEffect(() => () => leave?.(id), [leave, id]);

  const membership = useMemo(
    () => ({
      report: (
        memberId: string,
        save: TGroupedDraftSave,
        memberStatus: TContentDocumentStatus,
      ) => {
        setMembers((current) => ({ ...current, [memberId]: save }));
        setStatuses((current) =>
          current[memberId] === memberStatus
            ? current
            : { ...current, [memberId]: memberStatus },
        );
      },
      leave: (memberId: string) =>
        setMembers((current) => omit(current, [memberId])),
    }),
    [],
  );

  const group: TDraftSaveGroup = parent ?? {
    combined: combineDraftSaves([own, ...values(members)]),
    statuses,
    ...membership,
  };

  return { group, isRoot: !parent };
};
