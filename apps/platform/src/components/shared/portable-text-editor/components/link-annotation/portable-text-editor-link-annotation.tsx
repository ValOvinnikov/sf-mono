import { NEW_TAB_LINK_REL } from '@platform/constants/new-tab-link';
import type { AnnotationRenderProps } from '@portabletext/editor';
import { sanitizeHref } from '@shinefold/email/html';
import { isString } from '@shinefold/utils/primitives';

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
      rel={NEW_TAB_LINK_REL.NOOPENER_NOREFERRER}
      className={
        safeHref ? portableTextEditorLinkAnnotationVariants() : undefined
      }
    >
      {children}
    </a>
  );
};
