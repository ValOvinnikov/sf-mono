import type { createGuideAction as TCreateGuideAction } from '@platform/server/content/create-guide-action';

export const createGuideAction = vi.fn<typeof TCreateGuideAction>();
