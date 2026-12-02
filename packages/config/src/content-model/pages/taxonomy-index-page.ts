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
      field.reference('taxonomyList', {
        to: ['module_taxonomyList'],
        isReadOnly: true,
      }),
    ],
  });
