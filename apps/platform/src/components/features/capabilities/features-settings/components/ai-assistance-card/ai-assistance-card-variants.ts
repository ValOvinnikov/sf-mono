import { tv } from '@platform/utils/tv/tv';

export const aiAssistanceCardVariants = tv({
  slots: {
    body: ['flex flex-col gap-4'],
    options: ['flex flex-col gap-2'],
    rules: ['flex flex-col gap-1.5 text-platform-13 text-platform-text'],
    rule: ['flex gap-2'],
    ruleIcon: ['mt-0.5 text-platform-ok'],
  },
});
