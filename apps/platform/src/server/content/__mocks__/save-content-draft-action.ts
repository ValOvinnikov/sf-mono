import type { saveContentDraftAction as TSaveContentDraftAction } from '@platform/server/content/save-content-draft-action';

export const saveContentDraftAction = vi.fn<typeof TSaveContentDraftAction>();
