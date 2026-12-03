import type { THeroModuleType } from '@shinefold/config';
import { HeroBlogModule } from '@web/modules/hero-blog/hero-blog-module';
import { HeroProfileModule } from '@web/modules/hero-profile/hero-profile-module';
import { HeroStatementModule } from '@web/modules/hero-statement/hero-statement-module';
import type { TModuleComponent } from '@web/modules/module-renderer';

export const HERO_MODULE_MAP: Record<THeroModuleType, TModuleComponent> = {
  module_heroBlog: HeroBlogModule,
  module_heroProfile: HeroProfileModule,
  module_heroStatement: HeroStatementModule,
};
