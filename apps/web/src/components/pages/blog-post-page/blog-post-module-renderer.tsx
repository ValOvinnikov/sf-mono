import type { THeroModuleType, TPagePostType } from '@shinefold/config';
import type { TModule } from '@shinefold/service';
import { CtaModule } from '@web/modules/cta/cta-module';
import { HeroBlogModule } from '@web/modules/hero-blog/hero-blog-module';
import { HeroProfileModule } from '@web/modules/hero-profile/hero-profile-module';
import { HeroStatementModule } from '@web/modules/hero-statement/hero-statement-module';
import {
  renderHeroModule,
  renderModules,
  type TModuleComponent,
  type TModuleComponentProps,
} from '@web/modules/module-renderer';
import { NewsletterModule } from '@web/modules/newsletter/newsletter-module';
import { PostLatestModule } from '@web/modules/post-latest/post-latest-module';
import { PostRelatedModule } from '@web/modules/post-related/post-related-module';
import { TaxonomyListModule } from '@web/modules/taxonomy-list/taxonomy-list-module';
import type { ReactNode } from 'react';

const BLOG_POST_MAP: Partial<Record<TPagePostType, TModuleComponent>> = {
  module_postRelated: PostRelatedModule,
  module_newsletter: NewsletterModule,
  module_cta: CtaModule,
  module_postLatest: PostLatestModule,
  module_taxonomyList: TaxonomyListModule,
};

const BLOG_POST_HERO_MAP: Record<THeroModuleType, TModuleComponent> = {
  module_heroBlog: HeroBlogModule,
  module_heroProfile: HeroProfileModule,
  module_heroStatement: HeroStatementModule,
};

export interface IBlogPostHeroProps {
  hero: TModule<THeroModuleType>;
}

export const BlogPostHero = async ({
  hero,
}: IBlogPostHeroProps): Promise<ReactNode> =>
  renderHeroModule({ hero, map: BLOG_POST_HERO_MAP, headingLevel: 2 });

export interface IBlogPostModuleRendererProps {
  modules: TModule<TPagePostType>[];
  context?: TModuleComponentProps['context'];
}

export const BlogPostModuleRenderer = ({
  modules,
  context,
}: IBlogPostModuleRendererProps): ReactNode =>
  renderModules({ modules, map: BLOG_POST_MAP, context });
