import { rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  type TLegalPageKind,
} from '@shinefold/config/constants';

import { toOptionSubset } from './option-subset';
import { dropdownField } from './tile-field';

export const LEGAL_PAGE_KIND_FIELD = 'kind';

export const legalPageKindField = (kinds: readonly TLegalPageKind[]) =>
  dropdownField(LEGAL_PAGE_KIND_FIELD, toOptionSubset(kinds), {
    rules: [
      rule.required(),
      rule.lookup(CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND),
    ],
  });
