import {
  ctaButtonsField,
  footnoteField,
  heroBackgroundAndShapeFields,
  heroContentPositionFields,
  heroEyebrowField,
  heroFieldsets,
  heroImageField,
  heroLayoutField,
  heroMediaOrderSplitField,
  heroMediaOrderStackedField,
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

export const heroStatementModule = contentType({
  name: 'module_heroStatement',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.HEROES,
  preview: { title: TITLE_FIELD },
  fieldsets: heroFieldsets,
  fields: [
    titleField(),
    ...heroBackgroundAndShapeFields(),
    moduleHeadingBlockField(),
    heroEyebrowField(),
    heroImageField(),
    ctaButtonsField(),
    footnoteField(),
    ...heroContentPositionFields(),
    heroMediaOrderSplitField(),
    heroMediaOrderStackedField(),
    heroLayoutField(),
  ],
});
