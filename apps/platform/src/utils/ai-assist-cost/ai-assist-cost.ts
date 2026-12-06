import {
  AI_ASSIST_FIELD,
  type TAiAssistField,
} from '@shinefold/config/constants';

const { TOPIC, TAGS } = AI_ASSIST_FIELD;

export const countAssistsFor = (fields: readonly TAiAssistField[]) =>
  fields.filter((field) => field !== TOPIC || !fields.includes(TAGS)).length;
