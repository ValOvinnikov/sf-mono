import type { TContentType } from '@shinefold/config/content-model/format';

import { contentModule } from './content';
import { embedModule } from './embed';
import { faqModule } from './faq';
import { featureHighlightsModule } from './feature-highlights';
import { featureListModule } from './feature-list';
import { sectionPagesModule } from './section-pages';
import { timelineModule } from './timeline';

export const explainerModuleContentTypes: readonly TContentType[] = [
  contentModule,
  featureListModule,
  featureHighlightsModule,
  timelineModule,
  faqModule,
  sectionPagesModule,
  embedModule,
];
