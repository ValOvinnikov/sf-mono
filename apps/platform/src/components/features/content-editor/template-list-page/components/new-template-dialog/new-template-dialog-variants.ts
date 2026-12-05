import { tv } from '@platform/utils/tv/tv';

export const newTemplateDialogVariants = tv({
  slots: {
    fields: ['flex flex-col gap-4'],
    start: ['m-0 min-w-0 border-0 p-0'],
    legend: ['mb-[5px] p-0 text-platform-13 font-semibold text-platform-text'],
    options: ['flex flex-col gap-2'],
  },
});
