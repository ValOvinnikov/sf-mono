import type { createTemplateAction as TCreateTemplateAction } from '@platform/server/content/create-template-action';

export const createTemplateAction = vi.fn<typeof TCreateTemplateAction>();
