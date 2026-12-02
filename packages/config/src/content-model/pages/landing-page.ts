import {
  languageField,
  LANDING_PARENT_FIELD,
  LANDING_SECTION_SETTINGS,
  ORDER_RANK_FIELD,
  pageHeadingBlockField,
  SECTION_NAVIGATION_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  seoField,
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
  slugField,
  type TLandingSectionSetting,
  templateField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';
import { templateModulesField } from '@shinefold/config/content-model/templates/template-sections';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  REFERENCE_FILTER,
  RULE_LEVEL,
  type TPageType,
} from '@shinefold/config/constants';

import { getTranslatedPageKind } from './translated-page-kind';

const LANDING_PAGE_TYPE = 'page_landing' satisfies TPageType;
const LANDING_TEMPLATE_TYPE = 'template_landing';

const SECTION_ROOT_ONLY_SETTINGS: readonly string[] = [
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
];

const isNotSectionRoot = ({ document }: TFieldScope): boolean =>
  document[SECTION_NAVIGATION_FIELD] !== true;

const sectionSettingField = ({
  field: name,
  initialValue,
}: TLandingSectionSetting) =>
  field.boolean(name, {
    default: initialValue,
    isHidden: SECTION_ROOT_ONLY_SETTINGS.includes(name)
      ? isNotSectionRoot
      : undefined,
    rules: [
      rule.lookup(CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE, {
        level: RULE_LEVEL.WARNING,
      }),
    ],
  });

const sectionNavigationFields = LANDING_SECTION_SETTINGS.flatMap((setting) =>
  setting.field === SECTION_NAVIGATION_FIELD
    ? [
        sectionSettingField(setting),
        field.string(SECTION_NAVIGATION_TITLE_FIELD, {
          isHidden: isNotSectionRoot,
        }),
      ]
    : [sectionSettingField(setting)],
);

export const landingPage = contentType({
  name: LANDING_PAGE_TYPE,
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: getTranslatedPageKind(LANDING_PAGE_TYPE),
  preview: { title: TITLE_FIELD },
  fields: [
    field.string(ORDER_RANK_FIELD, { isHidden: true, isReadOnly: true }),
    languageField(),
    titleField(),
    field.reference(LANDING_PARENT_FIELD, {
      to: [LANDING_PAGE_TYPE],
      filter: REFERENCE_FILTER.OTHER_PAGE_IN_SAME_LANGUAGE,
      canCreate: false,
      rules: [rule.lookup(CONTENT_LOOKUP_RULE.LANDING_PARENT)],
    }),
    slugField({
      urlPreview: LANDING_PAGE_TYPE,
      rules: [
        rule.named(CONTENT_RULE.LANDING_SLUG),
        rule.lookup(CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS),
      ],
    }),
    ...pageHeadingBlockField(),
    templateField({ type: LANDING_TEMPLATE_TYPE }),
    templateModulesField(LANDING_TEMPLATE_TYPE),
    ...sectionNavigationFields,
    seoField(),
  ],
});
