'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useRichTextInsertsContext } from '@platform/components/features/content-editor/fields/rich-text-field/components/inserts-context/rich-text-inserts-context';
import type { TRichTextInsert } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { useRichTextInsertName } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/use-rich-text-insert-name';
import { useAnnounce } from '@platform/components/shared/live-region';
import { EDITABLE_ROOT_SELECTOR } from '@platform/constants/portable-text';
import { findMemberProblem } from '@platform/utils/content-field-problem/content-field-problem';
import {
  contentModelCopy,
  toRuleMessageValues,
} from '@platform/utils/content-model-copy/content-model-copy';
import {
  useEditor,
  useEditorSelector,
  type Path,
  type PortableTextObject,
} from '@portabletext/editor';
import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { type RefObject, useEffect, useId, useRef } from 'react';
import * as R from 'remeda';

import { endOfBlockBefore } from './end-of-block-before';

type TBlockCardScope = {
  member: PortableTextObject;
  path: Path;
  insert: TRichTextInsert;
  cardRef: RefObject<TMaybeNull<HTMLDivElement>>;
};

export const useBlockCard = ({
  member,
  path,
  insert,
  cardRef,
}: TBlockCardScope) => {
  const editor = useEditor();
  const t = useTranslations('contentEditor.richText.insert');
  const tRichText = useTranslations('contentEditor.richText');
  const tModel = useTranslations('contentModel');
  const announce = useAnnounce();
  const { fieldPath, openKey, setOpenKey } = useRichTextInsertsContext();
  const { problems, revealField } = useContentDocumentForm();
  const editRef = useRef<HTMLButtonElement>(null);
  const firstFieldId = useId();
  const formId = useId();
  const { _key: key } = member;
  const kind = useRichTextInsertName()(insert.type);
  const isOpen = openKey === key && Boolean(insert.Form);
  const isFirst = useEditorSelector(
    editor,
    ({ context: { value } }) => value[0]?._key === key,
  );
  const isLast = useEditorSelector(
    editor,
    ({ context: { value } }) => value.at(-1)?._key === key,
  );
  const memberPath = [...fieldPath, { _key: key }];
  const problem = findMemberProblem(problems, memberPath);
  const message =
    insert.failureOf?.(member, tRichText) ??
    (problem &&
      tModel(
        contentModelCopy.rule(problem.code),
        toRuleMessageValues(problem.params),
      ));

  useEffect(() => {
    if (isOpen) document.getElementById(firstFieldId)?.focus();
  }, [isOpen, firstFieldId]);

  return {
    kind,
    summary: insert.summary(member, tRichText),
    message,
    isOpen,
    isFirst,
    isLast,
    editRef,
    firstFieldId,
    formId,
    memberPath,
    toggle: () => {
      setOpenKey(isOpen ? undefined : key);
      if (isOpen) editRef.current?.focus();
    },
    moveUp: () => {
      editor.send({ type: 'move.block up', at: path });
      announce(t('movedUp', { kind }));
    },
    moveDown: () => {
      editor.send({ type: 'move.block down', at: path });
      announce(t('movedDown', { kind }));
    },
    remove: () => {
      const before = endOfBlockBefore(editor.getSnapshot(), key);

      if (before) editor.send({ type: 'select', at: before });
      cardRef.current?.closest<HTMLElement>(EDITABLE_ROOT_SELECTOR)?.focus();
      editor.send({ type: 'delete.block', at: path });
      if (isOpen) setOpenKey(undefined);
      announce(t('removed', { kind }));
    },
    fix: () => {
      setOpenKey(key);
      if (problem) revealField(problem.path);
    },
    update: (props: Record<string, unknown>) => {
      const cleared = R.keys(R.pickBy(props, isUndefined));

      editor.send({
        type: 'block.set',
        at: path,
        props: R.omit(props, cleared),
      });
      if (hasLength(cleared)) {
        editor.send({ type: 'block.unset', at: path, props: cleared });
      }
    },
  };
};

export type TBlockCard = ReturnType<typeof useBlockCard>;
