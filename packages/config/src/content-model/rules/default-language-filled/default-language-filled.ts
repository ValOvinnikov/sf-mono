import {
  hasLocalizedValue,
  readLocalizedBlockText,
  readLocalizedValue,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isUndefined } from '@shinefold/utils/primitives';

export const checkDefaultLanguageFilled: TRuleCheck = ({
  value,
  params,
  context: { defaultLanguage },
}) =>
  reportWhen(
    params.isTextRequired === true &&
      Array.isArray(readLocalizedValue(value, defaultLanguage))
      ? isUndefined(readLocalizedBlockText(value, defaultLanguage))
      : !hasLocalizedValue(value, defaultLanguage),
  );
