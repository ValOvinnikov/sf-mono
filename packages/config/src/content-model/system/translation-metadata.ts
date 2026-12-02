import { translatedPageReference } from '@shinefold/config/content-model/fields';
import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';

export const translationMetadataType = contentType({
  name: 'translation.metadata',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.localized('translations', translatedPageReference()),
    field.array('schemaTypes', { of: [field.string()] }),
  ],
});
