import type { TContentType } from '@shinefold/config/content-model/format';

import { postFeaturedModule } from './post-featured-module';
import { postLatestModule } from './post-latest-module';
import { postListModule } from './post-list-module';
import { postRelatedModule } from './post-related-module';
import { taxonomyListModule } from './taxonomy-list-module';

export const postModuleContentTypes: readonly TContentType[] = [
  postListModule,
  postLatestModule,
  postFeaturedModule,
  postRelatedModule,
  taxonomyListModule,
];
