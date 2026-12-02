import { tv } from '@platform/utils/tv/tv';

const CONTENT_COLUMN_PHONE_GUTTER_CLASSES = 'p-4';

export const CONTENT_COLUMN_PHONE_GUTTER_BLEED_CLASSES = '-mx-4 -mb-4';

export const contentColumnClasses = tv({
  base: [
    'w-full max-w-[1180px] md:p-platform-content',
    CONTENT_COLUMN_PHONE_GUTTER_CLASSES,
  ],
});
