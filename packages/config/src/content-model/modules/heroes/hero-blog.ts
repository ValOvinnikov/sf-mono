import {
  dropdownField,
  eyebrowField,
  heroBackgroundAndShapeFields,
  heroContentPositionFields,
  heroFieldsets,
  heroLayoutField,
  heroMediaOrderSplitField,
  heroMediaOrderStackedField,
  isPostSource,
  localizedImageField,
  PINNED_POST_FIELD,
  postSourceField,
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
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  CTA_ACTION_APPEARANCE,
  DOCUMENT_KIND,
  MODULE_KIND,
  POST_SOURCE,
  REFERENCE_FILTER,
  RULE_LEVEL,
} from '@shinefold/config/constants';

const POST_FIELDSET = 'post';
const PRIMARY_ACTION_FIELDSET = 'primaryAction';
const PRIMARY_ACTION_LABEL_MAX_LENGTH = 40;

const isPinned = isPostSource(POST_SOURCE.PINNED);

const isPinnedPostChosen = (scope: TFieldScope): boolean =>
  !isPinned(scope) || Boolean(scope.value);

export const heroBlogModule = contentType({
  name: 'module_heroBlog',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.HEROES,
  preview: { title: TITLE_FIELD },
  fieldsets: [
    { name: POST_FIELDSET },
    { name: PRIMARY_ACTION_FIELDSET, isCollapsed: false },
    ...heroFieldsets,
  ],
  fields: [
    titleField(),
    ...heroBackgroundAndShapeFields(),
    postSourceField({
      default: POST_SOURCE.NEWEST_FEATURED,
      fieldset: POST_FIELDSET,
    }),
    field.reference(PINNED_POST_FIELD, {
      to: ['page_post'],
      filter: REFERENCE_FILTER.PUBLISHED_POST,
      fieldset: POST_FIELDSET,
      isHidden: (scope) => !isPinned(scope),
      rules: [
        rule.local(CONTENT_RULE.HERO_PINNED_POST_REQUIRED, isPinnedPostChosen),
        rule.lookup(CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED, {
          level: RULE_LEVEL.WARNING,
        }),
      ],
    }),
    localizedImageField(),
    eyebrowField(),
    field.localized('primaryActionLabel', field.string(), {
      fieldset: PRIMARY_ACTION_FIELDSET,
      rules: [
        rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
        rule.maxLength(PRIMARY_ACTION_LABEL_MAX_LENGTH),
      ],
    }),
    dropdownField('primaryActionAppearance', CTA_ACTION_APPEARANCE, {
      default: CTA_ACTION_APPEARANCE.CONTAINED,
      fieldset: PRIMARY_ACTION_FIELDSET,
      rules: [rule.required()],
    }),
    field.named('ctaSecondaryButton', { name: 'secondaryAction' }),
    ...heroContentPositionFields(),
    heroMediaOrderSplitField(),
    heroMediaOrderStackedField(),
    heroLayoutField(),
  ],
});
