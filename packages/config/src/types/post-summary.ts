import type { PostTakeaways } from '@shinefold/config/content-model/generated/content-types';

export type TPostSummary = NonNullable<PostTakeaways['summary']>;

export type TPostTakeaways = PostTakeaways;
