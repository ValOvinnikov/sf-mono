import { MENU_POPUP_MAX_WIDTH } from '@platform/components/shared/menu-surface';
import { tv } from '@platform/utils/tv/tv';

export const richTextLinkCardVariants = tv({
  slots: {
    popup: [MENU_POPUP_MAX_WIDTH, 'flex flex-col gap-1 p-3'],
    name: ['text-platform-13-5 font-semibold text-platform-text'],
    note: ['text-platform-12 text-platform-muted'],
    warning: ['text-platform-12 text-platform-warn'],
    actions: ['mt-2 flex gap-2'],
  },
});
