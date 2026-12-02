import {
  TAXONOMY_LIST_FIELD,
  TAXONOMY_LIST_MODULE_TYPE,
} from '@shinefold/config/content-model/fields';
import { field, rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  type TPageType,
} from '@shinefold/config/constants';

import { indexPage } from './index-page';

export const taxonomyIndexPage = ({
  name,
  templateType,
}: {
  name: TPageType;
  templateType: string;
}) =>
  indexPage({
    name,
    templateType,
    rules: [rule.lookup(CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND)],
    fields: [
      field.reference(TAXONOMY_LIST_FIELD, {
        to: [TAXONOMY_LIST_MODULE_TYPE],
        isReadOnly: true,
      }),
    ],
  });
