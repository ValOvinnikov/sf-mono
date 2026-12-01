import {
  readLocalizedString,
  readMembers,
  readObject,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { isDefined } from 'remeda';

export const checkPricingSingleHighlightedTier: TRuleCheck = ({
  value,
  context: { defaultLanguage },
}) =>
  reportWhen(
    hasArrayGotMultipleItems(
      readMembers(value).filter((tier) =>
        isDefined(
          readLocalizedString(readObject(tier).highlightLabel, defaultLanguage),
        ),
      ),
    ),
  );
