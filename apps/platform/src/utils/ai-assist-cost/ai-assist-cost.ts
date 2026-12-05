import type { TAiSuggestField } from '@platform/constants/post-editor';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';

const { TOPIC, TAGS } = AI_ASSIST_FIELD;

export const countAssistsFor = (fields: readonly TAiSuggestField[]) =>
  fields.filter((field) => field !== TOPIC || !fields.includes(TAGS)).length;
