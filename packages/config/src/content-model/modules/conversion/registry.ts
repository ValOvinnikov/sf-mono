import type { TContentType } from '@shinefold/config/content-model/format';

import { contactFormModule } from './contact-form-module';
import { cookieSettingsModule } from './cookie-settings-module';
import { ctaModule } from './cta-module';
import { newsletterModule } from './newsletter-module';
import { pricingModule } from './pricing-module';

export const conversionModuleContentTypes: readonly TContentType[] = [
  ctaModule,
  newsletterModule,
  contactFormModule,
  cookieSettingsModule,
  pricingModule,
];
