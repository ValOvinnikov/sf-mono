import type {
  rankAfterWrite as TRankAfterWrite,
  rankSectionPages as TRankSectionPages,
} from '@platform/server/content/rank-section-pages';

export const rankSectionPages = vi.fn<typeof TRankSectionPages>();

export const rankAfterWrite = vi.fn<typeof TRankAfterWrite>();
