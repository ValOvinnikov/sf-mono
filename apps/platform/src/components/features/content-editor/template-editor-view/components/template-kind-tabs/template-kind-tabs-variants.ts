import { underlineTabClasses } from '@platform/components/shared/view-tabs';
import { tv } from '@platform/utils/tv/tv';

export const templateKindTabsVariants = tv({
  slots: {
    root: ['overflow-x-auto border-b border-platform-line'],
    list: ['flex min-w-max gap-5'],
    tab: [...underlineTabClasses, 'flex items-center whitespace-nowrap'],
  },
});
