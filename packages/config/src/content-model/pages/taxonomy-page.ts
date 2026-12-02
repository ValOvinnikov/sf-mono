import {
  languageField,
  pageHeadingBlockField,
  seoField,
  slugField,
  TAXONOMY_PAGES,
  templateField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import {
  templateModulesField,
  type TTemplateType,
} from '@shinefold/config/content-model/templates/template-sections';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_TYPE_KIND,
  type TPageType,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

type TTaxonomyPageOptions = { name: TPageType; templateType: TTemplateType };

const findTaxonomyPage = (name: TPageType) => {
  const page = TAXONOMY_PAGES.find(({ pageType }) => pageType === name);

  if (!page) {
    throw new Error(`"${name}" is not a taxonomy page type.`);
  }

  return page;
};

export const taxonomyPage = ({ name, templateType }: TTaxonomyPageOptions) => {
  const { termField, termType } = findTaxonomyPage(name);

  return contentType({
    name,
    kind: CONTENT_TYPE_KIND.DOCUMENT,
    documentKind: getTranslatedPageKind(name),
    preview: { title: TITLE_FIELD },
    fields: [
      languageField(),
      titleField(),
      slugField({
        urlPreview: name,
        rules: [rule.lookup(CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE)],
      }),
      field.reference(termField, {
        to: [termType],
        rules: [
          rule.required(),
          rule.lookup(CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE),
        ],
      }),
      ...pageHeadingBlockField(),
      templateField({ type: templateType }),
      templateModulesField(templateType),
      seoField(),
    ],
  });
};
