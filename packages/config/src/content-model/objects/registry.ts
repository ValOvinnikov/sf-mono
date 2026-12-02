import type { TContentType } from '@shinefold/config/content-model/format';
import {
  brandTaglineItemType,
  brandTaglineType,
} from '@shinefold/config/content-model/objects/brand-tagline';
import { codeType } from '@shinefold/config/content-model/objects/code';
import {
  primaryCtaButtonType,
  secondaryCtaButtonType,
} from '@shinefold/config/content-model/objects/cta-buttons';
import { embedType } from '@shinefold/config/content-model/objects/embed';
import { featureHighlightType } from '@shinefold/config/content-model/objects/feature-highlight';
import {
  moduleHeadingBlockType,
  pageHeadingBlockType,
} from '@shinefold/config/content-model/objects/heading-blocks';
import {
  bodyImageType,
  imageWithAltType,
  localizedImageWithAltType,
} from '@shinefold/config/content-model/objects/images';
import {
  ctaLayoutType,
  heroLayoutType,
  layoutType,
  wideLayoutType,
} from '@shinefold/config/content-model/objects/layouts';
import {
  cookieSettingsItemType,
  footerLinkGroupType,
  linkRefWithSubItemsType,
  logoItemType,
  socialProfileType,
} from '@shinefold/config/content-model/objects/links';
import { postTakeawaysType } from '@shinefold/config/content-model/objects/post-takeaways';
import { pricingPriceType } from '@shinefold/config/content-model/objects/pricing';
import { pricingTierType } from '@shinefold/config/content-model/objects/pricing-tier';
import {
  openGraphType,
  seoType,
} from '@shinefold/config/content-model/objects/seo';
import {
  newsletterTrustCueType,
  pricingFeatureType,
} from '@shinefold/config/content-model/objects/short-text-items';
import { statType } from '@shinefold/config/content-model/objects/stat';
import { tableType } from '@shinefold/config/content-model/objects/table';
import {
  asideType,
  cookieListType,
  cookiePreferencesLinkType,
  expandableSectionType,
  linkRefType,
} from '@shinefold/config/content-model/objects/text-embeds';
import { timelineItemType } from '@shinefold/config/content-model/objects/timeline-item';

export const objectContentTypes: readonly TContentType[] = [
  layoutType,
  heroLayoutType,
  wideLayoutType,
  ctaLayoutType,
  pageHeadingBlockType,
  imageWithAltType,
  moduleHeadingBlockType,
  localizedImageWithAltType,
  bodyImageType,
  asideType,
  linkRefType,
  cookiePreferencesLinkType,
  cookieListType,
  expandableSectionType,
  tableType,
  linkRefWithSubItemsType,
  logoItemType,
  socialProfileType,
  footerLinkGroupType,
  cookieSettingsItemType,
  primaryCtaButtonType,
  secondaryCtaButtonType,
  featureHighlightType,
  openGraphType,
  seoType,
  brandTaglineItemType,
  brandTaglineType,
  postTakeawaysType,
  statType,
  timelineItemType,
  pricingPriceType,
  pricingFeatureType,
  pricingTierType,
  newsletterTrustCueType,
  embedType,
  codeType,
];
