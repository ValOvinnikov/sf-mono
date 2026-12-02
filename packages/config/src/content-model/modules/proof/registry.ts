import type { TContentType } from '@shinefold/config/content-model/format';

import { logoWallModule } from './logo-wall-module';
import { statsModule } from './stats-module';
import { teamModule } from './team-module';
import { testimonialModule } from './testimonial-module';

export const proofModuleContentTypes: readonly TContentType[] = [
  testimonialModule,
  teamModule,
  logoWallModule,
  statsModule,
];
