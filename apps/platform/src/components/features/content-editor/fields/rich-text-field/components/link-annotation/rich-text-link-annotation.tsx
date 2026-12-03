import type { AnnotationRenderProps } from '@portabletext/editor';

import { richTextLinkAnnotationVariants } from './rich-text-link-annotation-variants';

export const RichTextLinkAnnotation = ({ children }: AnnotationRenderProps) => (
  <span className={richTextLinkAnnotationVariants()}>{children}</span>
);
