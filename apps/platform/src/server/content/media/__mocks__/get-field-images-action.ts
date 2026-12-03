import type { getFieldImagesAction as TGetFieldImagesAction } from '@platform/server/content/media/get-field-images-action';

export const getFieldImagesAction = vi.fn<typeof TGetFieldImagesAction>(
  async () => ({ isLoaded: false }),
);
