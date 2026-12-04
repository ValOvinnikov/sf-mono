import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { omit, values } from 'remeda';

import {
  combineDraftSaves,
  DraftSaveGroupContext,
  type TDraftSaveGroup,
  type TGroupedDocument,
  type TGroupedDraftSave,
} from './draft-save-group';
import {
  ownDocument,
  ownDraftSave,
  type TDraftSaveGroupMember,
} from './draft-save-group-member';

const withoutMember = <T>(current: Record<string, T>, memberId: string) =>
  omit(current, [memberId]);

export const useDraftSaveGroup = (member: TDraftSaveGroupMember) => {
  const own = ownDraftSave(member);
  const {
    document: { _id: id },
    status,
  } = member;
  const parent = useContext(DraftSaveGroupContext);
  const [members, setMembers] = useState<Record<string, TGroupedDraftSave>>({});
  const [documents, setDocuments] = useState<Record<string, TGroupedDocument>>(
    {},
  );
  const [statuses, setStatuses] = useState<
    Record<string, TContentDocumentStatus>
  >({});
  const latestRef = useRef({ save: own, document: ownDocument(member) });
  const { state, savedAt, changeCount, isStuck } = own;
  const report = parent?.report;
  const leave = parent?.leave;

  useEffect(() => {
    latestRef.current = { save: own, document: ownDocument(member) };
  });

  useEffect(() => {
    report?.(
      id,
      {
        state,
        savedAt,
        changeCount,
        isStuck,
        saveNow: () => latestRef.current.save.saveNow(),
      },
      status,
      {
        flush: () => latestRef.current.document.flush(),
        settlePublished: (revision) =>
          latestRef.current.document.settlePublished(revision),
        noteChangedElsewhere: (changed) =>
          latestRef.current.document.noteChangedElsewhere(changed),
      },
    );
  }, [report, id, state, savedAt, changeCount, isStuck, status]);

  useEffect(() => () => leave?.(id), [leave, id]);

  const membership = useMemo(
    () => ({
      report: (
        memberId: string,
        save: TGroupedDraftSave,
        memberStatus: TContentDocumentStatus,
        memberDocument: TGroupedDocument,
      ) => {
        setMembers((current) => ({ ...current, [memberId]: save }));
        setDocuments((current) =>
          current[memberId]
            ? current
            : { ...current, [memberId]: memberDocument },
        );
        setStatuses((current) =>
          current[memberId] === memberStatus
            ? current
            : { ...current, [memberId]: memberStatus },
        );
      },
      leave: (memberId: string) => {
        setMembers((current) => withoutMember(current, memberId));
        setDocuments((current) => withoutMember(current, memberId));
      },
    }),
    [],
  );

  const group: TDraftSaveGroup = parent ?? {
    combined: combineDraftSaves([own, ...values(members)]),
    statuses,
    documents,
    ...membership,
  };

  return { group, isRoot: !parent };
};
