import type { TTemplateType } from '@shinefold/config/content-model';

export const PAGE_TEMPLATE_TYPE = 'template_landing';

export const TEMPLATE_KIND_TYPES = [
  'template_home',
  'template_postIndex',
  'template_topic',
  'template_topicIndex',
  'template_tag',
  'template_tagIndex',
  PAGE_TEMPLATE_TYPE,
  'template_privacyIndex',
  'template_legalIndex',
] as const satisfies readonly TTemplateType[];

export type TTemplateKindType = (typeof TEMPLATE_KIND_TYPES)[number];

export const TEMPLATE_CHOICE_ACTION = {
  NEW_TEMPLATE: 'NEW_TEMPLATE',
} as const;

export const TEMPLATE_OPTIONS_TEST_ID = 'template-options';
