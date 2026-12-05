import { CONTROL_MODE } from '@platform/constants/control-mode';
import { DISABLED_READONLY_SURFACE_CLASSES } from '@platform/utils/disabled-state-classes/disabled-state-classes';
import {
  FIELD_INPUT_LINE_HEIGHT_CLASSES,
  FIELD_INPUT_PADDING_CLASSES,
  FIELD_SURFACE_CLASSES,
} from '@platform/utils/field-surface-classes/field-surface-classes';
import { SPLIT_FOCUS_RING_BOTTOM_CLASSES } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { INVALID_SURFACE_CLASSES } from '@platform/utils/invalid-state-classes/invalid-state-classes';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';
import type { VariantProps } from 'tailwind-variants';

export const portableTextEditorVariants = tv({
  slots: {
    root: ['group/editor', 'flex', 'flex-col'],
    editable: [
      'w-full',
      '[&_p]:relative [&_p]:m-0',
      '[&_:is(h2,h3,h4)]:relative [&_:is(h2,h3,h4)]:m-0 [&_:is(h2,h3,h4)]:font-semibold [&_:is(h2,h3,h4)]:font-platform [&_:is(h2,h3,h4)]:tracking-normal',
      '[&_h2]:text-platform-16 [&_h3]:text-platform-15 [&_h4]:text-platform-14',
      '[&_blockquote]:relative [&_blockquote]:m-0 [&_blockquote]:border-l-2 [&_blockquote]:border-platform-line [&_blockquote]:pl-3',
      '[&_ul]:m-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:m-0 [&_ol]:list-decimal [&_ol]:pl-5',
    ],
    placeholder: ['text-platform-muted'],
    token: [
      'rounded-platform-3 bg-platform-line-2 px-1 py-px',
      'font-platform-mono text-platform-12-5 font-medium',
    ],
  },
  variants: {
    size: {
      [SIZE.SM]: {
        root: [
          'rounded-platform-control border border-platform-control-line bg-platform-surface',
          'has-[[contenteditable][data-invalid]]:border-platform-bad-line',
        ],
        editable: [
          'min-h-18 px-2.5 py-2 outline-hidden',
          'text-platform-16 md:min-h-14 md:text-platform-13-5 text-platform-text',
          FIELD_INPUT_LINE_HEIGHT_CLASSES,
        ],
      },
      [SIZE.MD]: {
        root: ['rounded-platform-control'],
        editable: [
          'min-h-[140px] outline-hidden',
          FIELD_SURFACE_CLASSES,
          INVALID_SURFACE_CLASSES,
        ],
      },
    },
    mode: {
      [CONTROL_MODE.EDITABLE]: {},
      [CONTROL_MODE.READ_ONLY]: {
        editable: [DISABLED_READONLY_SURFACE_CLASSES, 'text-platform-muted'],
      },
      [CONTROL_MODE.DISABLED]: {
        editable: [
          DISABLED_READONLY_SURFACE_CLASSES,
          'cursor-not-allowed text-platform-muted',
        ],
      },
    },
    isOneLine: {
      true: { editable: ['min-h-0 md:min-h-0'] },
      false: {},
    },
    isLongForm: {
      true: {
        editable: [
          'min-h-60',
          'text-platform-16 leading-relaxed md:text-platform-16 *:max-w-prose',
          '[&_h2]:text-platform-20 [&_h3]:text-platform-16 [&_h4]:text-platform-15',
          '[&_blockquote]:pl-4',
        ],
      },
      false: {},
    },
  },
  compoundVariants: [
    {
      size: SIZE.SM,
      isOneLine: true,
      class: { editable: [FIELD_INPUT_PADDING_CLASSES] },
    },
    {
      size: SIZE.MD,
      mode: CONTROL_MODE.EDITABLE,
      class: { editable: ['rounded-t-none border-t-0'] },
    },
    {
      size: SIZE.MD,
      mode: CONTROL_MODE.EDITABLE,
      isLongForm: true,
      class: { editable: [SPLIT_FOCUS_RING_BOTTOM_CLASSES] },
    },
  ],
  defaultVariants: {
    size: SIZE.MD,
    mode: CONTROL_MODE.EDITABLE,
    isOneLine: false,
    isLongForm: false,
  },
});

type TPortableTextEditorVariants = VariantProps<
  typeof portableTextEditorVariants
>;

export type TPortableTextEditorSize = NonNullable<
  TPortableTextEditorVariants['size']
>;
