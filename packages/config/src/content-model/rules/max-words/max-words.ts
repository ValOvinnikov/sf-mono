import {
  readTextBlocks,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { countBlockWords } from '@shinefold/utils/portable-text';
import { isNumber } from 'remeda';

export const checkMaxWords: TRuleCheck = ({ value, params: { limit } }) => {
  const count = countBlockWords(readTextBlocks(value));

  return isNumber(limit) && count > limit ? [{ params: { count } }] : [];
};
