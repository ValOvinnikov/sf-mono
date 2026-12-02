import {
  readObject,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';

import { COOKIE_STATEMENT_SLUG } from '@shinefold/config/constants';

export const checkLegalDocumentSlug: TRuleCheck = ({ value }) =>
  reportWhen(readObject(value).current === COOKIE_STATEMENT_SLUG, {
    slug: COOKIE_STATEMENT_SLUG,
  });
