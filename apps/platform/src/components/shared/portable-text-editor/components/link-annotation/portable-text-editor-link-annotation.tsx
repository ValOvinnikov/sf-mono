import type { AnnotationRenderProps } from '@portabletext/editor';
import { isString } from '@shinefold/utils/primitives';
import { sanitizeHref } from '@shinefold/utils/sanitize-href';

import { portableTextEditorLinkAnnotationVariants } from './portable-text-editor-link-annotation-variants';

export const PortableTextEditorLinkAnnotation = ({
  annotation,
  children,
}: AnnotationRenderProps) => {
  const { href } = annotation;
  const safeHref = sanitizeHref(isString(href) ? href : '');

  return (
    <a
      href={safeHref ?? undefined}
      rel="noopener noreferrer"
      className={
        safeHref ? portableTextEditorLinkAnnotationVariants() : undefined
      }
    >
      {children}
    </a>
  );
};
