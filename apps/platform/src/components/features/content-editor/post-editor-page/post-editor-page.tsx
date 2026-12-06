import type { TContentEditorViewProps } from '@platform/components/features/content-editor/content-editor-view';
import {
  PostEditorView,
  type TPostEditorViewProps,
} from '@platform/components/features/content-editor/post-editor-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { bindModuleSectionActions } from '@platform/server/content-editor/bind-module-section-actions';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';

type TPostEditorPageProps = {
  tenant: TPlatformTenant;
  viewProps: TContentEditorViewProps;
  post: TPostEditorViewProps['post'];
};

export const PostEditorPage = async ({
  tenant,
  viewProps,
  post,
}: TPostEditorPageProps) => {
  const { document } = viewProps.loaded;
  const moduleUses = await loadModuleSectionUses(tenant.id, document);
  const { publishSet, inPlaceActions, pickerActions } =
    bindModuleSectionActions(tenant.id, CONTENT_SECTION.POSTS, document._id);

  return (
    <PostEditorView
      {...viewProps}
      post={post}
      actions={{ ...viewProps.actions, publishSet }}
      sections={{
        moduleUses,
        inPlaceActions,
        pickerActions,
      }}
    />
  );
};
