import {
  readLocalizedBlockText,
  readLocalizedString,
  readLocalizedValue,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';

export const checkDefaultLanguageFilled: TRuleCheck = ({
  value,
  params,
  context: { defaultLanguage },
}) => {
  const entry = readLocalizedValue(value, defaultLanguage);

  if (!Array.isArray(entry)) {
    return reportWhen(isUndefined(readLocalizedString(value, defaultLanguage)));
  }

  return reportWhen(
    params.isTextRequired === true
      ? isUndefined(readLocalizedBlockText(value, defaultLanguage))
      : !hasLength(entry),
  );
};
