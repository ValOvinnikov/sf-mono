import { PageEditorPage } from '@platform/components/features/content-editor/page-editor-page';
import { TemplateEditorPage } from '@platform/components/features/content-editor/template-editor-page';
import type { ComponentProps } from 'react';

type TSectionsEditorPageProps = ComponentProps<typeof PageEditorPage> & {
  isTemplate: boolean;
  previewHrefOf: (documentId: string) => string;
};

export const SectionsEditorPage = ({
  isTemplate,
  previewHrefOf,
  ...props
}: TSectionsEditorPageProps) =>
  isTemplate ? (
    <TemplateEditorPage {...props} previewHrefOf={previewHrefOf} />
  ) : (
    <PageEditorPage {...props} />
  );
