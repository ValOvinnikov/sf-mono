import { ContentMoreView } from '@platform/components/features/content-editor/content-more-view';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { resolveContentLanguageTag } from '@platform/server/content/resolve-content-language-state';
import { loadMoreSectionCounts } from '@platform/server/content-editor/load-more-section-counts';
import { pageMetadata } from '@platform/server/page-metadata/page-metadata';
import {
  type TContentLanguageSearchParams,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import { adminRoutes } from '@platform/utils/routes/routes';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<TContentLanguageSearchParams>;
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('contentMore');
}

export default async function TenantContentMorePage({
  params,
  searchParams,
}: TProps) {
  const [{ tenantId }, { language }] = await Promise.all([
    params,
    searchParams,
  ]);
  const languageTag = resolveContentLanguageTag(
    await requireContentEditor(tenantId),
    language,
  );
  const counts = await loadMoreSectionCounts(tenantId);

  return (
    <ContentMoreView
      counts={counts}
      sectionHref={(section) =>
        withContentLanguageParam(
          adminRoutes.tenantContent(tenantId, section),
          languageTag,
        )
      }
    />
  );
}
