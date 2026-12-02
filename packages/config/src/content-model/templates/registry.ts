import {
  rule,
  type TContentType,
} from '@shinefold/config/content-model/format';

import { CONTENT_LOOKUP_RULE } from '@shinefold/config/constants';

import { templateType } from './template-type';

const TAXONOMY_LIST_RULES = [
  rule.lookup(CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND),
];

export const templateContentTypes: readonly TContentType[] = [
  templateType('template_home'),
  templateType('template_landing'),
  templateType('template_post'),
  templateType('template_postIndex'),
  templateType('template_topicIndex', TAXONOMY_LIST_RULES),
  templateType('template_topic'),
  templateType('template_tagIndex', TAXONOMY_LIST_RULES),
  templateType('template_tag'),
  templateType('template_privacyIndex'),
  templateType('template_legalIndex'),
];
