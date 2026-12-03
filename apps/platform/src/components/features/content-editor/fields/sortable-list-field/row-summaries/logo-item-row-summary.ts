import { hasLength, isString } from '@shinefold/utils/primitives';

import type { TRowSummary } from './row-summary';

export const logoItemRowSummary: TRowSummary = ({ name }, { t }) => ({
  title: isString(name) && hasLength(name) ? name : t('untitledLogo'),
  detail: undefined,
  badge: undefined,
});
