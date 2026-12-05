export { isTenantStoreContext } from '@shinefold/service/store/context/context';

export const getPostPublishedAtMock = vi.fn();

export const hasPostTakeawaysMock = vi.fn();

export const saveSkimDraftMock = vi.fn();

export const getPublishedPostBodyMock = vi.fn();

export const service = {
  entities: { posts: { v1: { getPostPublishedAt: getPostPublishedAtMock } } },
  editorial: {
    skim: {
      v1: {
        getPublishedPostBody: getPublishedPostBodyMock,
        hasPostTakeaways: hasPostTakeawaysMock,
        saveSkimDraft: saveSkimDraftMock,
      },
    },
  },
};
