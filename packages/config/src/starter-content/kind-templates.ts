import type {
  Template_landing,
  Template_post,
} from '@shinefold/config/content-model/generated/content-types';

import { STARTER_DOCUMENT_IDS } from './starter-document-ids';
import type { TStarterTemplate } from './starter-document-shape';
import { starterTemplate } from './starter-pages';

export function buildKindTemplates() {
  return [
    starterTemplate(
      STARTER_DOCUMENT_IDS.LANDING_TEMPLATE,
      'template_landing',
      'Page',
    ) satisfies TStarterTemplate<Template_landing>,
    starterTemplate(
      STARTER_DOCUMENT_IDS.POST_TEMPLATE,
      'template_post',
      'Post',
    ) satisfies TStarterTemplate<Template_post>,
  ];
}
