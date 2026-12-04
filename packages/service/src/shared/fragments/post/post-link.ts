import { q } from '@shinefold/service/sanity/query/query';

export const postLinkFragment = q
  .fragmentForType<'page_post'>()
  .project((sub) => ({
    _id: true,
    headingBlock: sub
      .field('headingBlock')
      .project((heading) => ({
        heading: heading.field('heading').notNull(),
      }))
      .notNull(),
    slug: sub.field('slug.current').notNull(),
  }));
