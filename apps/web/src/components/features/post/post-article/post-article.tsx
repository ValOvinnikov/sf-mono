import { routes } from '@shinefold/config';
import { Prose } from '@shinefold/ui/components/atoms/prose';
import { Article } from '@shinefold/ui/components/organisms/article';
import { ContentsRailLayout } from '@web/components/shared/contents-rail-layout';
import {
  PortableText,
  postBodyOverride,
} from '@web/components/shared/portable-text';
import { SanityImage } from '@web/components/shared/sanity-image';
import { SmartLink } from '@web/components/shared/smart-link';
import { POST_LOG } from '@web/constants/post';
import { PostSummaryProvider } from '@web/context/post-summary-provider';
import { getPostPage } from '@web/server/post/get-post-page/get-post-page';
import { getRequestContext } from '@web/server/request-context/request-context';
import { guardPageLoaderResult } from '@web/utils/guard-page-loader-result';
import { toAuthorImage } from '@web/utils/to-author-image';
import { getFormatter, getTranslations } from 'next-intl/server';

import { ArticleBodyFocusTarget } from './components/article-body-focus-target/article-body-focus-target';
import { PostArticleActions } from './components/post-article-actions/post-article-actions';
import { PostSummaryCard } from './components/post-summary-card/post-summary-card';
import { postArticleVariants } from './post-article-variants';

export type TPostArticleProps = {
  slug: string;
};

const s = postArticleVariants();

export const PostArticle = async ({ slug }: TPostArticleProps) => {
  const result = await getPostPage(slug);
  const post = guardPageLoaderResult(result, POST_LOG.ARTICLE_FETCH_FAILED, {
    slug,
  });
  const {
    id,
    title,
    excerpt,
    topic,
    tags,
    body,
    author,
    publishedAt,
    readingTimeMinutes,
    heroImage,
    postTakeaways,
  } = post;

  const [format, blogPostT, { sanityContext }] = await Promise.all([
    getFormatter(),
    getTranslations('blogPostPage'),
    getRequestContext(),
  ]);
  const authorImage = author?.image
    ? toAuthorImage(author.image, sanityContext)
    : undefined;

  const readingTime = blogPostT('readingTime', { count: readingTimeMinutes });
  const formattedDate = format.dateTime(new Date(publishedAt), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const footerTags = tags.flatMap(({ title: label, slug: tagSlug }) =>
    tagSlug ? [{ label, href: routes.tag(tagSlug) }] : [],
  );

  return (
    <PostSummaryProvider>
      <Article>
        <Article.Header
          className={s.hero()}
          dataTestId="post-article-header"
          title={title}
          topic={
            topic && {
              label: topic.title,
              href: topic.slug ? routes.topic(topic.slug) : undefined,
              linkAs: SmartLink,
            }
          }
          lead={excerpt}
          meta={{
            author: author && {
              name: author.name,
              ...authorImage,
              href: author.profileUrl,
            },
            publishedAt,
            formattedDate,
            readingTime,
            linkAs: SmartLink,
            actions: (
              <PostArticleActions
                postId={id}
                slug={slug}
                title={title}
                hasSummary={Boolean(postTakeaways)}
              />
            ),
          }}
          belowMeta={
            postTakeaways && (
              <PostSummaryCard
                takeaways={postTakeaways}
                readingTimeMinutes={readingTimeMinutes}
              />
            )
          }
          coverMedia={
            heroImage ? (
              <SanityImage
                image={heroImage}
                width={1200}
                height={675}
                sizes="(min-width: 1024px) 800px, 100vw"
                priority={true}
                className={s.coverImage()}
              />
            ) : undefined
          }
        />

        <Article.Body className={s.body()}>
          <ArticleBodyFocusTarget>
            <ContentsRailLayout
              body={body}
              footer={<Article.Footer tags={footerTags} linkAs={SmartLink} />}
            >
              <Prose className={s.prose()}>
                <PortableText value={body} components={postBodyOverride} />
              </Prose>
            </ContentsRailLayout>
          </ArticleBodyFocusTarget>
        </Article.Body>
      </Article>
    </PostSummaryProvider>
  );
};
