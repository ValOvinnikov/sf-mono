import { ContentDocumentForm } from '@platform/components/features/content-editor/content-document-form/content-document-form';
import {
  ContentEditorView,
  type TContentEditorViewProps,
} from '@platform/components/features/content-editor/content-editor-view';
import { LinkPageLanguagesNote } from '@platform/components/features/content-editor/link-page-languages-note';
import {
  INTERNAL_REFERENCE_FIELD,
  LINK_DOCUMENT_TYPE,
} from '@platform/utils/link-document-type/link-document-type';
import type { ComponentProps } from 'react';

type TStandardEditorViewProps = {
  viewProps: TContentEditorViewProps;
  linkPageLanguages: ComponentProps<typeof LinkPageLanguagesNote>['initial'];
};

export const StandardEditorView = ({
  viewProps,
  linkPageLanguages,
}: TStandardEditorViewProps) => (
  <ContentEditorView {...viewProps}>
    {viewProps.loaded.document._type === LINK_DOCUMENT_TYPE ? (
      <ContentDocumentForm
        afterField={{
          [INTERNAL_REFERENCE_FIELD]: (
            <LinkPageLanguagesNote initial={linkPageLanguages} />
          ),
        }}
      />
    ) : undefined}
  </ContentEditorView>
);
