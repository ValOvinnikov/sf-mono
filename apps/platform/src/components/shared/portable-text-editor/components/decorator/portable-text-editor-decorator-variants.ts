import { tv } from '@platform/utils/tv/tv';

export const portableTextEditorDecoratorVariants = tv({
  slots: {
    code: [
      'rounded-platform-3 bg-platform-line-2 px-1 py-px',
      'font-platform-mono text-[0.92em]',
    ],
    highlight: ['rounded-platform-3 bg-platform-brand-weak text-inherit'],
  },
});
