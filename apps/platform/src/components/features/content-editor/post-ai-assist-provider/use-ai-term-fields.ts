'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { AI_SUGGEST_FIELD_PATH } from '@platform/constants/post-editor';
import {
  isReferenceField,
  readReferenceId,
  readReferenceMemberFields,
  readReferenceMembers,
  toChosenReferences,
  toReferenceValue,
  withReferenceMember,
} from '@platform/utils/reference-value/reference-value';
import { AI_ASSIST_FIELD, POST_TAGS_MAX } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';
import { useState } from 'react';

export const useAiTermFields = () => {
  const { references } = useContentDocumentForm();
  const topic = useContentField(AI_SUGGEST_FIELD_PATH[AI_ASSIST_FIELD.TOPIC]);
  const tags = useContentField(AI_SUGGEST_FIELD_PATH[AI_ASSIST_FIELD.TAGS]);
  const [suggestedTagIds, setSuggestedTagIds] =
    useState<TMaybeUndefined<readonly string[]>>();
  const members = readReferenceMembers(tags?.value);
  const chosenTagIds = toChosenReferences(members).map(({ id }) => id);
  const isTagsFull = chosenTagIds.length >= POST_TAGS_MAX;

  return {
    topic: topic && {
      isReadOnly: topic.isReadOnly,
      isEmpty: !readReferenceId(topic.value),
      choose: (id: TMaybeNull<string>) => {
        const { valueField } = topic;
        if (!id) topic.setValue(undefined);
        else if (isReferenceField(valueField)) {
          topic.setValue(toReferenceValue(id, valueField));
        }
      },
    },
    tags: tags && {
      isReadOnly: tags.isReadOnly,
      isAnswered: Boolean(suggestedTagIds),
      hasOnePlaceLeft: chosenTagIds.length === POST_TAGS_MAX - 1,
      isNoneFit: Boolean(suggestedTagIds && !hasLength(suggestedTagIds)),
      suggested: isTagsFull
        ? []
        : (suggestedTagIds ?? []).filter(
            (id) => !chosenTagIds.includes(id) && references.documents[id],
          ),
      add: (id: string) => {
        const candidate = references.documents[id];
        const next =
          candidate &&
          withReferenceMember(
            members,
            readReferenceMemberFields(tags.valueField),
            candidate,
          );
        if (next) tags.setValue(next);
      },
    },
    setSuggestedTagIds,
  };
};
