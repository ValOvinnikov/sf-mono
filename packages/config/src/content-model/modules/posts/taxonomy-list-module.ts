import {
  alignmentFields,
  brandVariantField,
  dropdownField,
  moduleHeadingBlockField,
  showToggleField,
  TAXONOMY_LIST_MODULE_TYPE,
  TITLE_FIELD,
  titleField,
  wideLayoutField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  MODULE_KIND,
  TAXONOMY_KIND,
  TAXONOMY_SORT,
} from '@shinefold/config/constants';

const TERMS_FIELDSET = 'terms';

export const taxonomyListModule = contentType({
  name: TAXONOMY_LIST_MODULE_TYPE,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  moduleKind: MODULE_KIND.POSTS,
  preview: { title: TITLE_FIELD },
  fieldsets: [{ name: TERMS_FIELDSET }],
  fields: [
    titleField(),
    brandVariantField(),
    moduleHeadingBlockField(),
    dropdownField('taxonomy', TAXONOMY_KIND, { fieldset: TERMS_FIELDSET }),
    dropdownField('sortOrder', TAXONOMY_SORT, {
      fieldset: TERMS_FIELDSET,
      default: TAXONOMY_SORT.ALPHABETICAL,
    }),
    field.number('limit', {
      fieldset: TERMS_FIELDSET,
      rules: [rule.integer(), rule.min(1)],
    }),
    showToggleField({ name: 'showLatestPosts', default: true }),
    ...alignmentFields(),
    wideLayoutField(),
  ],
});
