import {
  dropdownField,
  linkReferenceField,
  moduleHeadingBlockField,
  TITLE_FIELD,
  titleField,
  toOptionSubset,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FEATURE_ICONS,
} from '@shinefold/config/constants';

const ICON_FIELD = 'icon';
const IMAGE_FIELD = 'image';

export const hasFeatureVisual = ({ document }: TFieldScope): boolean =>
  Boolean(document[ICON_FIELD] || document[IMAGE_FIELD]);

const featureVisualRequired = () =>
  rule.local(CONTENT_RULE.FEATURE_VISUAL_REQUIRED, hasFeatureVisual);

export const featureBlockType = contentType({
  name: 'block_feature',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  preview: { title: TITLE_FIELD, media: IMAGE_FIELD },
  fields: [
    titleField(),
    moduleHeadingBlockField(),
    dropdownField(ICON_FIELD, toOptionSubset(FEATURE_ICONS), {
      rules: [featureVisualRequired()],
    }),
    field.named('localizedImageWithAlt', {
      name: IMAGE_FIELD,
      rules: [featureVisualRequired()],
    }),
    linkReferenceField(),
  ],
});
