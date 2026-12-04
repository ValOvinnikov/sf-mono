import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { MORE_CONTENT_SECTIONS } from '@platform/constants/content-nav';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { ContentLanguageProvider } from '@platform/context/content-language-provider';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { loadPersonLink } from '@platform/server/content/load-person-link';
import { resolveContentLanguageState } from '@platform/server/content/resolve-content-language-state';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import {
  contentLanguageTag,
  withContentLanguageParam,
} from '@platform/utils/content-language-param/content-language-param';
import type {
  TContentListQuery,
  TContentListTarget,
} from '@platform/utils/content-list-query/content-list-query';
import { viewOnlySectionOf } from '@platform/utils/content-permissions/content-permissions';
import type { TSearchParam } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';

export type TContentListPageProps = {
  context: TTenantMembershipContext;
  target: TContentListTarget;
  query: TContentListQuery;
  trashPath: string;
  morePath: string;
  language: TSearchParam;
};

export const ContentListPage = async ({
  context,
  target,
  query,
  trashPath,
  morePath,
  language,
}: TContentListPageProps) => {
  const {
    tenant,
    viewer: { canManage },
  } = context;
  const [sectionType] = CONTENT_SECTION_EDITORS[target.section].types;
  const languageState = resolveContentLanguageState(context, language);
  const [list, trashCount, authorPrompt, personLink] = await Promise.all([
    loadContentList(tenant, target, query, languageState.current),
    loadContentTrashCount(tenant.id),
    loadAuthorPrompt(context, target),
    loadPersonLink(context, target),
  ]);
  const languageTag = contentLanguageTag(languageState);

  return (
    <ContentLanguageProvider value={languageState}>
      <ContentViewerProvider value={{ canManage }}>
        <ContentListView
          target={target}
          query={{
            ...query,
            status: list.status,
            page: list.page,
            language: languageTag,
          }}
          list={list}
          trash={{ count: trashCount, href: trashPath }}
          authorPrompt={authorPrompt}
          personLink={personLink}
          moreHref={
            isOneOf(MORE_CONTENT_SECTIONS, target.section)
              ? withContentLanguageParam(morePath, languageTag)
              : undefined
          }
          viewOnlySection={viewOnlySectionOf({ canManage }, sectionType)}
        />
      </ContentViewerProvider>
    </ContentLanguageProvider>
  );
};
