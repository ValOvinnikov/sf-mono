import { ContentField } from '@platform/components/features/content-editor/content-document-form';
import { MEDIA_QUERY } from '@platform/constants/media-query';
import { POST_FIELD } from '@platform/constants/post-editor';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { stubMatchingMediaQuery } from '@platform/testing/match-media';
import { stubEditorGeometry } from '@platform/testing/portable-text-editor/stub-editor-geometry';
import { stubIsContentEditable } from '@platform/testing/portable-text-editor/stub-is-content-editable';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { ReactNode } from 'react';

type TEditorFieldScope = { path: TContentPath; document: TContentDocument };

export const renderEditorField = (
  { path, document }: TEditorFieldScope,
  besideField?: ReactNode,
) => {
  stubEditorGeometry();
  stubIsContentEditable();
  stubMatchingMediaQuery(MEDIA_QUERY.MD_UP);

  return renderInContentDocumentForm(
    <>
      <ContentField path={path} />
      {besideField}
    </>,
    { document },
  );
};

export const renderPostContent = (
  content: readonly unknown[],
  besideField?: ReactNode,
) =>
  renderEditorField(
    {
      path: [POST_FIELD.CONTENT],
      document: { ...mockPostDocument(), [POST_FIELD.CONTENT]: content },
    },
    besideField,
  );
