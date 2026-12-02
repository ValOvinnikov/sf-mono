import { tv } from '@platform/utils/tv/tv';

export const dateTimeFieldVariants = tv({
  slots: {
    root: ['grid gap-2 md:grid-cols-2'],
    legend: ['sr-only'],
    input: ['max-md:min-h-11'],
  },
});
