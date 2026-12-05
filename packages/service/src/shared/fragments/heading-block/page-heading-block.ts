import { q } from '@shinefold/service/sanity/query/query';

export const pageHeadingBlockFragment = q
  .fragmentForType<'pageHeadingBlock'>()
  .project((sub) => ({
    heading: sub.field('heading').notNull(),
    supportingText: sub.field('supportingText').nullable(true),
  }));

export const pageHeadingBlockDraftFragment = q
  .fragmentForType<'pageHeadingBlock'>()
  .project((sub) => ({
    heading: sub.field('heading').nullable(true),
    supportingText: sub.field('supportingText').nullable(true),
  }));
