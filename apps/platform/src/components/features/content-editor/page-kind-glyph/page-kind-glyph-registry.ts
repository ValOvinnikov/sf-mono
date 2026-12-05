import BlogGlyph from '@platform/assets/page-glyphs/blog.svg';
import CookiesGlyph from '@platform/assets/page-glyphs/cookies.svg';
import GuideGlyph from '@platform/assets/page-glyphs/guide.svg';
import HomeGlyph from '@platform/assets/page-glyphs/home.svg';
import LegalGlyph from '@platform/assets/page-glyphs/legal.svg';
import PageGlyph from '@platform/assets/page-glyphs/page.svg';
import ParentPageGlyph from '@platform/assets/page-glyphs/parent-page.svg';
import PostGlyph from '@platform/assets/page-glyphs/post.svg';
import PrivacyGlyph from '@platform/assets/page-glyphs/privacy.svg';
import TagGlyph from '@platform/assets/page-glyphs/tag.svg';
import TagsGlyph from '@platform/assets/page-glyphs/tags.svg';
import TopicGlyph from '@platform/assets/page-glyphs/topic.svg';
import TopicsGlyph from '@platform/assets/page-glyphs/topics.svg';
import type { TGlyph } from '@platform/components/shared/icon';
import { PAGE_KIND, type TPageKind } from '@platform/constants/page-kind';

export const PAGE_KIND_GLYPH_REGISTRY = {
  [PAGE_KIND.HOME]: HomeGlyph,
  [PAGE_KIND.PAGE]: PageGlyph,
  [PAGE_KIND.GUIDE]: GuideGlyph,
  [PAGE_KIND.PARENT_PAGE]: ParentPageGlyph,
  [PAGE_KIND.BLOG]: BlogGlyph,
  [PAGE_KIND.POST]: PostGlyph,
  [PAGE_KIND.TOPICS]: TopicsGlyph,
  [PAGE_KIND.TOPIC]: TopicGlyph,
  [PAGE_KIND.TAGS]: TagsGlyph,
  [PAGE_KIND.TAG]: TagGlyph,
  [PAGE_KIND.LEGAL]: LegalGlyph,
  [PAGE_KIND.PRIVACY]: PrivacyGlyph,
  [PAGE_KIND.COOKIES]: CookiesGlyph,
} as const satisfies Record<TPageKind, TGlyph>;
