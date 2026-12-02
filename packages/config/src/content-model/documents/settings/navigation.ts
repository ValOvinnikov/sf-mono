import {
  languageSwitcherField,
  linkReferenceField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import { contentType, field } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';

export const navigationSettingsType = contentType({
  name: 'settings_navigation',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SINGLETON,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    field.array('items', {
      of: [
        field.named(PORTABLE_TEXT_BLOCK_TYPE.LINK_REF),
        field.named('linkRefWithSubItems'),
      ],
    }),
    linkReferenceField({ name: 'headerAction' }),
    field.named('brandTagline', { name: 'tagline' }),
    languageSwitcherField(),
  ],
});
