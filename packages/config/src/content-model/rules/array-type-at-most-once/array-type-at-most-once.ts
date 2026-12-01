import {
  readMembers,
  readObject,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';

export const checkArrayTypeAtMostOnce: TRuleCheck = ({ value, params }) =>
  reportWhen(
    hasArrayGotMultipleItems(
      readMembers(value).filter(
        (member) => readObject(member)._type === params.type,
      ),
    ),
  );
