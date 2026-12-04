import {
  LOCALE_BCP47_TAGS,
  routes,
  type TLocaleBcp47Tag,
  type TLocaleIsoCode,
  type TMaybeUndefined,
} from '@shinefold/config';
import type { TPostDetail, TTenantContentContext } from '@shinefold/service';
import { hasLength } from '@shinefold/utils/primitives';
import { toLocalizedPathname } from '@web/utils/to-localized-pathname';
import { toSharingImage } from '@web/utils/to-sharing-image';

export type TBlogPostingSchema = {
  '@context': 'https://schema.org';
  '@type': 'BlogPosting';
  headline: string;
  description: TMaybeUndefined<string>;
  image: TMaybeUndefined<string>;
  datePublished: string;
  dateModified: string;
  author: TMaybeUndefined<{ '@type': 'Person'; name: string }>;
  url: string;
  keywords: TMaybeUndefined<string>;
  inLanguage: TLocaleBcp47Tag;
};

type TBlogPostingLanguage = {
  locale: TLocaleIsoCode;
  defaultLocale: TLocaleIsoCode;
};

export const buildBlogPostingSchema = (
  post: TPostDetail,
  base: TMaybeUndefined<URL>,
  context: TTenantContentContext,
  { locale, defaultLocale }: TBlogPostingLanguage,
): TMaybeUndefined<TBlogPostingSchema> => {
  if (!base) return undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.heroImage
      ? new URL(toSharingImage(post.heroImage, context).url, base).href
      : undefined,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: post.author && { '@type': 'Person', name: post.author.name },
    url: new URL(
      toLocalizedPathname({
        href: routes.post(post.slug),
        locale,
        defaultLocale,
      }),
      base,
    ).href,
    keywords: hasLength(post.tags)
      ? post.tags.map((tag) => tag.title).join(', ')
      : undefined,
    inLanguage: LOCALE_BCP47_TAGS[locale],
  };
};
