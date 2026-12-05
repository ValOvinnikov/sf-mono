import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view/content-editor-view';
import { LinkDocumentForm } from '@platform/components/features/content-editor/link-document-form';
import { LINK_DOCUMENT_TYPE } from '@platform/utils/link-document-type/link-document-type';
import type { ComponentProps } from 'react';

type TStandardEditorViewProps = {
  viewProps: TContentEditorViewProps;
  linkPageLanguages: ComponentProps<typeof LinkDocumentForm>['initial'];
};

export const StandardEditorView = ({
  viewProps,
  linkPageLanguages,
}: TStandardEditorViewProps) => (
  <ContentEditorView {...viewProps}>
    {viewProps.loaded.document._type === LINK_DOCUMENT_TYPE ? (
      <LinkDocumentForm initial={linkPageLanguages} />
    ) : undefined}
  </ContentEditorView>
);
