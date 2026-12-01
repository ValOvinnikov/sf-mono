import {
  readMembers,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { countBlockWords } from '@shinefold/utils/portable-text';
import { isPlainObject } from '@shinefold/utils/primitives';
import { isNumber } from 'remeda';

export const checkMaxWords: TRuleCheck = ({ value, params: { limit } }) => {
  const count = countBlockWords(readMembers(value).filter(isPlainObject));

  return isNumber(limit) && count > limit ? [{ params: { count } }] : [];
};
