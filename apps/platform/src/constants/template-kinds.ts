import type { TTemplateType } from '@shinefold/config/content-model';

export const TEMPLATE_KIND_TYPES = [
  'template_home',
  'template_post',
  'template_postIndex',
  'template_topic',
  'template_topicIndex',
  'template_tag',
  'template_tagIndex',
  'template_landing',
  'template_privacyIndex',
  'template_legalIndex',
] as const satisfies readonly TTemplateType[];
