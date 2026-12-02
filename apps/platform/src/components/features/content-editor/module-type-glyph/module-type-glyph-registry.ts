import ContactFormGlyph from '@platform/assets/module-glyphs/contact-form.svg';
import ContentGlyph from '@platform/assets/module-glyphs/content.svg';
import CookieSettingsGlyph from '@platform/assets/module-glyphs/cookie-settings.svg';
import CtaGlyph from '@platform/assets/module-glyphs/cta.svg';
import EmbedGlyph from '@platform/assets/module-glyphs/embed.svg';
import FaqGlyph from '@platform/assets/module-glyphs/faq.svg';
import FeatureHighlightsGlyph from '@platform/assets/module-glyphs/feature-highlights.svg';
import FeatureListGlyph from '@platform/assets/module-glyphs/feature-list.svg';
import HeroBlogGlyph from '@platform/assets/module-glyphs/hero-blog.svg';
import HeroProfileGlyph from '@platform/assets/module-glyphs/hero-profile.svg';
import HeroStatementGlyph from '@platform/assets/module-glyphs/hero-statement.svg';
import LogoWallGlyph from '@platform/assets/module-glyphs/logo-wall.svg';
import NewsletterGlyph from '@platform/assets/module-glyphs/newsletter.svg';
import PostFeaturedGlyph from '@platform/assets/module-glyphs/post-featured.svg';
import PostLatestGlyph from '@platform/assets/module-glyphs/post-latest.svg';
import PostListGlyph from '@platform/assets/module-glyphs/post-list.svg';
import PostRelatedGlyph from '@platform/assets/module-glyphs/post-related.svg';
import PricingGlyph from '@platform/assets/module-glyphs/pricing.svg';
import SectionPagesGlyph from '@platform/assets/module-glyphs/section-pages.svg';
import StatsGlyph from '@platform/assets/module-glyphs/stats.svg';
import TaxonomyListGlyph from '@platform/assets/module-glyphs/taxonomy-list.svg';
import TeamGlyph from '@platform/assets/module-glyphs/team.svg';
import TestimonialGlyph from '@platform/assets/module-glyphs/testimonial.svg';
import TimelineGlyph from '@platform/assets/module-glyphs/timeline.svg';
import type { TGlyph } from '@platform/components/shared/icon';
import type { TModuleType } from '@shinefold/config';

export const MODULE_TYPE_GLYPH_REGISTRY = {
  module_heroBlog: HeroBlogGlyph,
  module_heroStatement: HeroStatementGlyph,
  module_heroProfile: HeroProfileGlyph,
  module_postList: PostListGlyph,
  module_postLatest: PostLatestGlyph,
  module_postFeatured: PostFeaturedGlyph,
  module_postRelated: PostRelatedGlyph,
  module_taxonomyList: TaxonomyListGlyph,
  module_content: ContentGlyph,
  module_faq: FaqGlyph,
  module_sectionPages: SectionPagesGlyph,
  module_embed: EmbedGlyph,
  module_featureList: FeatureListGlyph,
  module_featureHighlights: FeatureHighlightsGlyph,
  module_timeline: TimelineGlyph,
  module_testimonial: TestimonialGlyph,
  module_team: TeamGlyph,
  module_logoWall: LogoWallGlyph,
  module_stats: StatsGlyph,
  module_cta: CtaGlyph,
  module_newsletter: NewsletterGlyph,
  module_contactForm: ContactFormGlyph,
  module_cookieSettings: CookieSettingsGlyph,
  module_pricing: PricingGlyph,
} as const satisfies Record<TModuleType, TGlyph>;
