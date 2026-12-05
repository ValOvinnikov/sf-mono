import type { TSidebarNavSection } from '@platform/components/features/layout/sidebar';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  EVERY_PLAN_PAGE,
  type TPlanPageAccess,
} from '@platform/utils/plan-page-access/plan-page-access';
import type { TStudioNav } from '@platform/utils/studio-nav-item/studio-nav-item';

export const tNavSections = makeEnTranslator('navSections');

export const NO_PLAN_PAGE: TPlanPageAccess = {
  look: false,
  voice: false,
  features: false,
  languages: false,
  email: false,
  leads: false,
  subscribers: false,
  team: false,
  billing: false,
};

export const WITH_STUDIO: TStudioNav = { hasStudio: true };
export const WITHOUT_STUDIO: TStudioNav = { hasStudio: false };
export const WITH_CONTENT_EDITOR: TStudioNav = {
  hasStudio: false,
  canEditContent: true,
};
export const EVERY_TENANT_NAV = { ...EVERY_PLAN_PAGE, ...WITH_STUDIO };

export const CONFIGURATION_KEYS = [
  'look',
  'voice',
  'features',
  'leads',
  'languages',
  'domain',
  'signIn',
  'email',
  'subscribers',
];
export const ALWAYS_AVAILABLE_KEYS = ['domain', 'signIn'];

export const translated = (keys: string[]) =>
  keys.map((key) => tNavSections(key));
export const labelsOf = (section: TSidebarNavSection) =>
  section.items.map((item) => item.label);
export const itemKeyed = (section: TSidebarNavSection, key: string) =>
  section.items.find((item) => item.label === tNavSections(key));
