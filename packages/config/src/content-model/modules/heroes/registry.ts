import type { TContentType } from '@shinefold/config/content-model/format';

import { heroBlogModule } from './hero-blog';
import { heroProfileModule } from './hero-profile';
import { heroStatementModule } from './hero-statement';

export const heroModuleContentTypes: readonly TContentType[] = [
  heroBlogModule,
  heroStatementModule,
  heroProfileModule,
];
