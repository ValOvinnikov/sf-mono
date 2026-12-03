import { readLocalizedString } from '@shinefold/config/content-model';

import { joinRowTitle, type TRowSummary } from './row-summary';

export const timelineItemRowSummary: TRowSummary = (
  { marker, heading },
  { language, t },
) => ({
  title:
    joinRowTitle([
      readLocalizedString(marker, language),
      readLocalizedString(heading, language),
    ]) ?? t('untitledItem'),
  detail: undefined,
  badge: undefined,
});
