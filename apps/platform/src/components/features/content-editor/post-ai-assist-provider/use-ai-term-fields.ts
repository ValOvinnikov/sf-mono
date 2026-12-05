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
  toReferenceMemberOf,
  toReferenceValue,
} from '@platform/utils/reference-value/reference-value';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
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
      isNoneFit: Boolean(suggestedTagIds && !hasLength(suggestedTagIds)),
      suggested: (suggestedTagIds ?? []).filter(
        (id) => !chosenTagIds.includes(id) && references.documents[id],
      ),
      add: (id: string) => {
        const candidate = references.documents[id];
        const member =
          candidate &&
          toReferenceMemberOf(
            readReferenceMemberFields(tags.valueField),
            candidate,
          );
        if (member) tags.setValue([...members, member]);
      },
    },
    setSuggestedTagIds,
  };
};
