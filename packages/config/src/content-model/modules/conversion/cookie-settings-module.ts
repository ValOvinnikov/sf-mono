import {
  brandVariantField,
  layoutField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import { contentType } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

export const cookieSettingsModule = contentType({
  name: 'module_cookieSettings',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.CONVERSION,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField({ isRequired: false }),
    layoutField(),
  ],
});
