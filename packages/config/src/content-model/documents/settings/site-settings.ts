import {
  dropdownField,
  pricePeriodWordingField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import { contentType, rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  CURRENCY,
  DOCUMENT_KIND,
} from '@shinefold/config/constants';

export const siteSettingsType = contentType({
  name: 'settings_site',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SINGLETON,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    dropdownField('currency', CURRENCY, { rules: [rule.required()] }),
    pricePeriodWordingField(),
  ],
});
