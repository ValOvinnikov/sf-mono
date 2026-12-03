import { readLocalizedString } from '@shinefold/config/content-model';

import { joinRowTitle, type TRowSummary } from './row-summary';

export const statRowSummary: TRowSummary = (
  { value, label },
  { language, t },
) => ({
  title:
    joinRowTitle([
      readLocalizedString(value, language),
      readLocalizedString(label, language),
    ]) ?? t('untitledStat'),
  detail: undefined,
  badge: undefined,
});
