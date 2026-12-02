import type {
  TNamedContentRule,
  TRuleCheck,
} from '@shinefold/config/content-model/format';
import { checkArrayTypeAtMostOnce } from '@shinefold/config/content-model/rules/array-type-at-most-once/array-type-at-most-once';
import { checkDefaultLanguageFilled } from '@shinefold/config/content-model/rules/default-language-filled/default-language-filled';
import { checkEmbedUrl } from '@shinefold/config/content-model/rules/embed-url/embed-url';
import { checkImageAltFilled } from '@shinefold/config/content-model/rules/image-alt-filled/image-alt-filled';
import { checkLandingSlug } from '@shinefold/config/content-model/rules/landing-slug/landing-slug';
import { checkLegalDocumentSlug } from '@shinefold/config/content-model/rules/legal-document-slug/legal-document-slug';
import { checkLinkAddressField } from '@shinefold/config/content-model/rules/link-address/link-address';
import { checkMaxWords } from '@shinefold/config/content-model/rules/max-words/max-words';
import { checkModulesEntitled } from '@shinefold/config/content-model/rules/modules-entitled/modules-entitled';
import { checkPricingCompareAtAboveAmount } from '@shinefold/config/content-model/rules/pricing-compare-at-above-amount/pricing-compare-at-above-amount';
import { checkPricingPricePeriodsUnique } from '@shinefold/config/content-model/rules/pricing-price-periods-unique/pricing-price-periods-unique';
import { checkPricingSingleHighlightedTier } from '@shinefold/config/content-model/rules/pricing-single-highlighted-tier/pricing-single-highlighted-tier';
import { checkPricingTierPlanIntervalRequired } from '@shinefold/config/content-model/rules/pricing-tier-plan-interval-required/pricing-tier-plan-interval-required';
import { checkPricingTierPriceLabelRequired } from '@shinefold/config/content-model/rules/pricing-tier-price-label-required/pricing-tier-price-label-required';
import { checkTableColumnCount } from '@shinefold/config/content-model/rules/table-column-count/table-column-count';
import { checkTimelineHorizontalItemCap } from '@shinefold/config/content-model/rules/timeline-horizontal-item-cap/timeline-horizontal-item-cap';
import { checkTimelineMarkerRequired } from '@shinefold/config/content-model/rules/timeline-marker-required/timeline-marker-required';

import { CONTENT_RULE } from '@shinefold/config/constants';

export const namedRuleChecks: Readonly<Record<TNamedContentRule, TRuleCheck>> =
  {
    [CONTENT_RULE.ARRAY_TYPE_AT_MOST_ONCE]: checkArrayTypeAtMostOnce,
    [CONTENT_RULE.DEFAULT_LANGUAGE_FILLED]: checkDefaultLanguageFilled,
    [CONTENT_RULE.EMBED_URL]: checkEmbedUrl,
    [CONTENT_RULE.IMAGE_ALT_FILLED]: checkImageAltFilled,
    [CONTENT_RULE.LANDING_SLUG]: checkLandingSlug,
    [CONTENT_RULE.LEGAL_DOCUMENT_SLUG]: checkLegalDocumentSlug,
    [CONTENT_RULE.LINK_ADDRESS]: checkLinkAddressField,
    [CONTENT_RULE.MAX_WORDS]: checkMaxWords,
    [CONTENT_RULE.MODULES_ENTITLED]: checkModulesEntitled,
    [CONTENT_RULE.PRICING_COMPARE_AT_ABOVE_AMOUNT]:
      checkPricingCompareAtAboveAmount,
    [CONTENT_RULE.PRICING_PRICE_PERIODS_UNIQUE]: checkPricingPricePeriodsUnique,
    [CONTENT_RULE.PRICING_SINGLE_HIGHLIGHTED_TIER]:
      checkPricingSingleHighlightedTier,
    [CONTENT_RULE.PRICING_TIER_PLAN_INTERVAL_REQUIRED]:
      checkPricingTierPlanIntervalRequired,
    [CONTENT_RULE.PRICING_TIER_PRICE_LABEL_REQUIRED]:
      checkPricingTierPriceLabelRequired,
    [CONTENT_RULE.TABLE_COLUMN_COUNT]: checkTableColumnCount,
    [CONTENT_RULE.TIMELINE_HORIZONTAL_ITEM_CAP]: checkTimelineHorizontalItemCap,
    [CONTENT_RULE.TIMELINE_MARKER_REQUIRED]: checkTimelineMarkerRequired,
  };
