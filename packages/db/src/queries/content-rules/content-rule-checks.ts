import {
  CONTENT_LOOKUP_RULE,
  type TContentLookupRule,
} from '@shinefold/config/constants';

import type { TContentRuleCheck } from './content-rule-check';
import { validateHasPage } from './validate-has-page';
import { validateLandingParent } from './validate-landing-parent';
import { validateLandingSlugUniqueAmongSiblings } from './validate-landing-slug-unique-among-siblings';
import { validateOnePerLanguage } from './validate-one-per-language';
import { validateSettingMatchesDefaultLanguage } from './validate-setting-matches-default-language';
import { validateSlugUniqueInLanguage } from './validate-slug-unique-in-language';
import { validateTemplateMatchesDefaultLanguage } from './validate-template-matches-default-language';
import { validateUniqueLegalPageKind } from './validate-unique-legal-page-kind';
import { validateUniqueTaxonomyReference } from './validate-unique-taxonomy-reference';

export const contentRuleCheckByCode = {
  [CONTENT_LOOKUP_RULE.ONE_PER_LANGUAGE]: validateOnePerLanguage,
  [CONTENT_LOOKUP_RULE.SLUG_UNIQUE_IN_LANGUAGE]: validateSlugUniqueInLanguage,
  [CONTENT_LOOKUP_RULE.LANDING_SLUG_UNIQUE_AMONG_SIBLINGS]:
    validateLandingSlugUniqueAmongSiblings,
  [CONTENT_LOOKUP_RULE.LANDING_PARENT]: validateLandingParent,
  [CONTENT_LOOKUP_RULE.SETTING_MATCHES_DEFAULT_LANGUAGE]:
    validateSettingMatchesDefaultLanguage,
  [CONTENT_LOOKUP_RULE.TEMPLATE_MATCHES_DEFAULT_LANGUAGE]:
    validateTemplateMatchesDefaultLanguage,
  [CONTENT_LOOKUP_RULE.UNIQUE_LEGAL_PAGE_KIND]: validateUniqueLegalPageKind,
  [CONTENT_LOOKUP_RULE.UNIQUE_TAXONOMY_REFERENCE]:
    validateUniqueTaxonomyReference,
  [CONTENT_LOOKUP_RULE.TERM_HAS_PAGE]: validateHasPage,
} satisfies Partial<Record<TContentLookupRule, TContentRuleCheck>>;
