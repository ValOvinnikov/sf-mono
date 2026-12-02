import type { TContentType } from '@shinefold/config/content-model/format';

import { faqBlockType } from './blocks/faq';
import { featureBlockType } from './blocks/feature';
import { testimonialBlockType } from './blocks/testimonial';
import { tagType, topicType } from './blog/taxonomy-term';
import { linkType } from './link/link';
import { migrationStateType } from './migration-state';
import { personType } from './person';
import { redirectType } from './redirect/redirect';
import { footerSettingsType } from './settings/footer';
import { navigationSettingsType } from './settings/navigation';
import { siteSettingsType } from './settings/site-settings';

export const documentContentTypes: readonly TContentType[] = [
  siteSettingsType,
  navigationSettingsType,
  footerSettingsType,
  topicType,
  tagType,
  personType,
  faqBlockType,
  featureBlockType,
  testimonialBlockType,
  linkType,
  redirectType,
  migrationStateType,
];
