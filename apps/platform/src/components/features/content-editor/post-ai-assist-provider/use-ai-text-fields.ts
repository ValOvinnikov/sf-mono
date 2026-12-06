'use client';

import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import {
  type TContentFieldState,
  useContentField,
} from '@platform/components/features/content-editor/content-document-form/use-content-field';
import {
  AI_SUGGEST_FIELDS,
  AI_TEXT_FIELD_PATH,
  type TAiSuggestField,
  type TAiTextField,
} from '@platform/constants/post-editor';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';

export type TAiTextFieldState = {
  text: string;
  isReadOnly: boolean;
  setText: (text: TMaybeUndefined<string>) => void;
};

const toTextFieldState = (
  state: TMaybeUndefined<TContentFieldState>,
): TMaybeUndefined<TAiTextFieldState> =>
  state && {
    text: readText(state.value),
    isReadOnly: state.isReadOnly,
    setText: state.setValue,
  };

const readMarks = (value: unknown): TAiSuggestField[] =>
  Array.isArray(value)
    ? value.filter((field) => isOneOf(AI_SUGGEST_FIELDS, field))
    : [];

export const useAiTextFields = () => {
  const introduction = useContentField(
    AI_TEXT_FIELD_PATH[AI_ASSIST_FIELD.INTRODUCTION],
  );
  const metaTitle = useContentField(
    AI_TEXT_FIELD_PATH[AI_ASSIST_FIELD.META_TITLE],
  );
  const metaDescription = useContentField(
    AI_TEXT_FIELD_PATH[AI_ASSIST_FIELD.META_DESCRIPTION],
  );
  const socialTitle = useContentField(
    AI_TEXT_FIELD_PATH[AI_ASSIST_FIELD.SOCIAL_TITLE],
  );
  const socialDescription = useContentField(
    AI_TEXT_FIELD_PATH[AI_ASSIST_FIELD.SOCIAL_DESCRIPTION],
  );
  const marks = useContentField([AI_SUGGESTED_FIELDS_FIELD]);
  const storedMarks = marks?.value;

  return {
    fields: {
      [AI_ASSIST_FIELD.INTRODUCTION]: toTextFieldState(introduction),
      [AI_ASSIST_FIELD.META_TITLE]: toTextFieldState(metaTitle),
      [AI_ASSIST_FIELD.META_DESCRIPTION]: toTextFieldState(metaDescription),
      [AI_ASSIST_FIELD.SOCIAL_TITLE]: toTextFieldState(socialTitle),
      [AI_ASSIST_FIELD.SOCIAL_DESCRIPTION]: toTextFieldState(socialDescription),
    } satisfies Record<TAiTextField, TMaybeUndefined<TAiTextFieldState>>,
    marked: readMarks(storedMarks),
    setMarked: (fields: readonly TAiSuggestField[]) => {
      const kept = Array.isArray(storedMarks)
        ? storedMarks.filter((field) => !isOneOf(AI_SUGGEST_FIELDS, field))
        : [];
      const next = [...kept, ...fields];
      marks?.setValue(hasLength(next) ? next : undefined);
    },
  };
};
