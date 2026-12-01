import {
  readLocalizedString,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

export const checkImageAltFilled: TRuleCheck = ({
  value,
  parent,
  context: { defaultLanguage },
}) =>
  reportWhen(
    Boolean(parent.asset) &&
      isUndefined(readLocalizedString(value, defaultLanguage)),
  );
