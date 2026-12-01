import {
  dropdownField,
  heroBackgroundAndShapeFields,
  heroContentPositionFields,
  heroEyebrowField,
  heroFieldsets,
  heroLayoutField,
  heroMediaOrderSplitField,
  heroMediaOrderStackedField,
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

const POST_SOURCE_FIELD = 'postSource';
const POST_FIELDSET = 'post';
const PRIMARY_ACTION_FIELDSET = 'primaryAction';
const PRIMARY_ACTION_LABEL_MAX_LENGTH = 40;

const isPinned = ({ parent }: TFieldScope): boolean =>
  parent[POST_SOURCE_FIELD] === POST_SOURCE.PINNED;

export const isPinnedPostChosen = (scope: TFieldScope): boolean =>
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
    dropdownField(POST_SOURCE_FIELD, POST_SOURCE, {
      default: POST_SOURCE.NEWEST_FEATURED,
      fieldset: POST_FIELDSET,
      rules: [
        rule.required(),
        rule.lookup(CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE),
      ],
    }),
    field.reference('post', {
      to: ['page_post'],
      filter: REFERENCE_FILTER.PUBLISHED_POST,
      fieldset: POST_FIELDSET,
      isHidden: (scope) => !isPinned(scope),
      rules: [
        rule.local(CONTENT_RULE.PINNED_POST_REQUIRED, isPinnedPostChosen),
        rule.lookup(CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED, {
          level: RULE_LEVEL.WARNING,
        }),
      ],
    }),
    field.named('localizedImageWithAlt', { name: 'image' }),
    heroEyebrowField(),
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
