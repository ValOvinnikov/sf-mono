'use client';

import { useRichTextLinks } from '@platform/components/features/content-editor/fields/rich-text-field/components/links-provider/rich-text-links-provider';

import {
  RichTextLinkDialog,
  type TRichTextLinkDialogProps,
} from './rich-text-link-dialog';

export const RichTextLinkDialogHost = (
  props: Omit<TRichTextLinkDialogProps, 'request'>,
) => {
  const { dialog } = useRichTextLinks();

  return dialog && <RichTextLinkDialog request={dialog} {...props} />;
};
