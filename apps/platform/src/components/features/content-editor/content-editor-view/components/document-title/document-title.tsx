'use client';

import { useDocumentCrumb } from '@platform/components/features/content-editor/content-document-form';
import type { TContentEditorHeading } from '@platform/components/features/content-editor/content-editor-view/content-editor-heading';

export type TDocumentTitleProps = {
  listHref: string;
  heading?: Pick<TContentEditorHeading, 'title' | 'crumb'>;
};

export const DocumentTitle = ({ listHref, heading }: TDocumentTitleProps) => {
  const title = useDocumentCrumb(listHref, heading?.crumb);

  return heading?.title ?? title;
};
