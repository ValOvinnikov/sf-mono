import { readLocalizedString } from '@shinefold/config/content-model';

import type { TRowSummary } from './row-summary';

export const logoItemRowSummary: TRowSummary = ({ name }, { language, t }) => ({
  title: readLocalizedString(name, language) ?? t('untitledLogo'),
  detail: undefined,
  badge: undefined,
});
