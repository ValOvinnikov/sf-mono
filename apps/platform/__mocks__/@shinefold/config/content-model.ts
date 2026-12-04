import type { validateContentDocument as TValidateContentDocument } from '@shinefold/config/content-model/index';

export * from '@shinefold/config/content-model/index';

export const validateContentDocument = vi.fn<typeof TValidateContentDocument>();
