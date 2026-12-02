import {
  cardModuleAppearance,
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

export const sectionPagesModule = contentType({
  name: 'module_sectionPages',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.EXPLAINERS,
  preview: { title: TITLE_FIELD },
  ...cardModuleAppearance({
    content: [titleField(), moduleHeadingBlockField({ isRequired: false })],
  }),
});
