import {
  CONTENT_LOOKUP_RULE,
  type TContentLookupRule,
} from '@shinefold/config/constants';

import type { TContentRuleCheck } from './content-rule-check';
import { validateHasPage } from './validate-has-page';
import { validateLandingParent } from './validate-landing-parent';
import { validateLandingSlugUniqueAmongSiblings } from './validate-landing-slug-unique-among-siblings';
import { validateNewestFeaturedHasCandidate } from './validate-newest-featured-has-candidate';
import { validateOnePerLanguage } from './validate-one-per-language';
import { validatePinnedPostTranslated } from './validate-pinned-post-translated';
import {
  validateRedirectDestinationNotChained,
  validateRedirectSourceNotChained,
} from './validate-redirect-chain';
import {
  validateAutomaticRedirectUnchanged,
  validateRedirectDestinationPublished,
  validateRedirectSourceNotShadowed,
} from './validate-redirect-page';
import { validateSettingMatchesDefaultLanguage } from './validate-setting-matches-default-language';
import { validateSlugUniqueInLanguage } from './validate-slug-unique-in-language';
import { validateTaxonomyListMatchesKind } from './validate-taxonomy-list-matches-kind';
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
  [CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED]:
    validateRedirectSourceNotChained,
  [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED]:
    validateRedirectDestinationNotChained,
  [CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED]:
    validateRedirectDestinationPublished,
  [CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED]:
    validateRedirectSourceNotShadowed,
  [CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED]:
    validateAutomaticRedirectUnchanged,
  [CONTENT_LOOKUP_RULE.NEWEST_FEATURED_HAS_CANDIDATE]:
    validateNewestFeaturedHasCandidate,
  [CONTENT_LOOKUP_RULE.PINNED_POST_TRANSLATED]: validatePinnedPostTranslated,
  [CONTENT_LOOKUP_RULE.TAXONOMY_LIST_MATCHES_KIND]:
    validateTaxonomyListMatchesKind,
} satisfies Record<TContentLookupRule, TContentRuleCheck>;
