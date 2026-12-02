import {
  embedUrlField,
  TITLE_FIELD,
  filledLocalizedStringField,
} from '@shinefold/config/content-model/fields';
import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';

export const embedType = contentType({
  name: 'embed',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: TITLE_FIELD },
  fields: [
    embedUrlField(),
    filledLocalizedStringField(TITLE_FIELD),
    field.localized('caption', field.string()),
  ],
});
