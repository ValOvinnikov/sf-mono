import { tv } from '@platform/utils/tv/tv';

export const trashRowDetailVariants = tv({
  slots: {
    wide: ['@max-3xl/data-table:group-data-stacked/table:sr-only'],
    phone: [
      'hidden @max-3xl/data-table:group-data-stacked/table:inline',
      "before:me-3 before:content-['·']",
    ],
  },
});
