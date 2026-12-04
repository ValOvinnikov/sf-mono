import type { createTranslationAction as TCreateTranslationAction } from '@platform/server/content/create-translation-action';

export const createTranslationAction = vi.fn<typeof TCreateTranslationAction>();
