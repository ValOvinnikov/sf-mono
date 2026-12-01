import { contentType, field } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  TRANSLATED_PAGE_TYPES,
} from '@shinefold/config/constants';

export const translationMetadataType = contentType({
  name: 'translation.metadata',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.localized(
      'translations',
      field.reference({ to: TRANSLATED_PAGE_TYPES }),
    ),
    field.array('schemaTypes', { of: [field.string()] }),
  ],
});
