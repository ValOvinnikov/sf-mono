import { field, rule } from '@shinefold/config/content-model/format';
import { values } from 'remeda';

import { AI_ASSIST_FIELD, FIELD_DISPLAY } from '@shinefold/config/constants';

import { toOptionSubset } from './option-subset';

export const AI_SUGGESTED_FIELDS_FIELD = 'aiSuggestedFields';
export const ALT_SUGGESTED_FIELD = 'isAltSuggested';

export const POST_AI_ASSIST_FIELDS = values(AI_ASSIST_FIELD).filter(
  (assistField) => assistField !== AI_ASSIST_FIELD.IMAGE_ALT,
);

export const aiSuggestedFieldsField = () =>
  field.array(AI_SUGGESTED_FIELDS_FIELD, {
    of: [
      field.string({
        options: toOptionSubset(POST_AI_ASSIST_FIELDS),
        display: FIELD_DISPLAY.DROPDOWN,
      }),
    ],
    isHidden: true,
    rules: [rule.unique()],
  });

export const altSuggestedField = () =>
  field.boolean(ALT_SUGGESTED_FIELD, { isHidden: true });
