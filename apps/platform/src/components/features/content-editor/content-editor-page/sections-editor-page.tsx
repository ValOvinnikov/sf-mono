import { ModuleEditorPage } from '@platform/components/features/content-editor/module-editor-page';
import { PageEditorPage } from '@platform/components/features/content-editor/page-editor-page';
import { TemplateEditorPage } from '@platform/components/features/content-editor/template-editor-page';
import { CONTENT_EDITOR_VIEW } from '@platform/constants/content-section-editors';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';
import type { ComponentProps } from 'react';

type TSectionsEditorPageProps = {
  view: TValueOf<typeof CONTENT_EDITOR_VIEW>;
  page: ComponentProps<typeof PageEditorPage>;
  language: TLocaleIsoCode;
  previewBasePath: string;
};

export const SectionsEditorPage = ({
  view,
  page,
  language,
  previewBasePath,
}: TSectionsEditorPageProps) => {
  if (view === CONTENT_EDITOR_VIEW.MODULE) {
    const { tenant, documentId, listPath, viewProps } = page;

    return (
      <ModuleEditorPage
        tenant={tenant}
        documentId={documentId}
        listPath={listPath}
        language={language}
        previewBasePath={previewBasePath}
        viewProps={viewProps}
      />
    );
  }

  return view === CONTENT_EDITOR_VIEW.TEMPLATE ? (
    <TemplateEditorPage {...page} previewBasePath={previewBasePath} />
  ) : (
    <PageEditorPage {...page} />
  );
};
