import type { TContentPath } from '@shinefold/config/content-model';

import type { TContentValueStep } from './content-field-at';

export const toStepsContentPath = (
  steps: readonly TContentValueStep[],
): TContentPath =>
  steps.map((step) =>
    'memberKey' in step ? { _key: step.memberKey } : step.name,
  );
