import {
  ctaButtonsField,
  heroBackgroundAndShapeFields,
  heroContentPositionFields,
  heroEyebrowField,
  heroFieldsets,
  heroLayoutField,
  heroMediaOrderSplitField,
  moduleHeadingBlockField,
  showToggleField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
} from '@shinefold/config/constants';

const SHOW_ROLE_FIELD = 'showRole';

export const isRoleShown = ({ parent }: TFieldScope): boolean =>
  parent[SHOW_ROLE_FIELD] !== false;

export const heroProfileModule = contentType({
  name: 'module_heroProfile',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.HEROES,
  preview: { title: TITLE_FIELD },
  fieldsets: heroFieldsets,
  fields: [
    titleField(),
    ...heroBackgroundAndShapeFields(),
    moduleHeadingBlockField(),
    field.reference('author', { to: ['person'], rules: [rule.required()] }),
    showToggleField({ name: SHOW_ROLE_FIELD, default: true }),
    heroEyebrowField({ isHidden: isRoleShown }),
    field.named('localizedImageWithAlt', { name: 'image' }),
    ctaButtonsField(),
    showToggleField({ name: 'showSocialLinks', default: true }),
    showToggleField({ name: 'showBio', default: true }),
    ...heroContentPositionFields(),
    heroMediaOrderSplitField(),
    heroLayoutField(),
  ],
});
