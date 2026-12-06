import {
  SINGLETON_EDITORS,
  type TSingletonContentSection,
} from '@platform/constants/singleton-editors';
import {
  requireContentEditor,
  requireDashboardContentEditor,
} from '@platform/server/auth/require-content-editor';
import type { TContentLanguageSearchParams } from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';

import {
  ContentEditorPage,
  type TContentEditorPageProps,
} from './content-editor-page';

type TSingletonEditorPageProps = Pick<
  TContentEditorPageProps,
  'context' | 'language'
> & {
  section: TSingletonContentSection;
  tenantId: TMaybeUndefined<string>;
};

const SingletonEditorPage = ({
  context,
  language,
  section,
  tenantId,
}: TSingletonEditorPageProps) => {
  const { documentId, listSection, previewDocumentId } =
    SINGLETON_EDITORS[section];
  const listPath = tenantId
    ? adminRoutes.tenantContent(tenantId, listSection)
    : adminRoutes.dashboardContent(listSection);

  return ContentEditorPage({
    context,
    language,
    section,
    documentId,
    listPath,
    listHref: listPath,
    previewTarget: {
      basePath: tenantId
        ? adminRoutes.tenantDraftPreviews(tenantId)
        : adminRoutes.dashboardDraftPreviews(),
      documentId: previewDocumentId,
    },
  });
};

export type TTenantSingletonPageProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TContentLanguageSearchParams>;
};

export const TenantSingletonEditorPage = async ({
  params,
  searchParams,
  section,
}: TTenantSingletonPageProps & Pick<TSingletonEditorPageProps, 'section'>) => {
  const [{ tenantId }, { language }] = await Promise.all([
    params,
    searchParams,
  ]);

  return SingletonEditorPage({
    context: await requireContentEditor(tenantId),
    language,
    section,
    tenantId,
  });
};

export type TDashboardSingletonPageProps = Pick<
  TTenantSingletonPageProps,
  'searchParams'
>;

export const DashboardSingletonEditorPage = async ({
  searchParams,
  section,
}: TDashboardSingletonPageProps &
  Pick<TSingletonEditorPageProps, 'section'>) => {
  const [context, { language }] = await Promise.all([
    requireDashboardContentEditor(),
    searchParams,
  ]);

  return SingletonEditorPage({
    context,
    language,
    section,
    tenantId: undefined,
  });
};
