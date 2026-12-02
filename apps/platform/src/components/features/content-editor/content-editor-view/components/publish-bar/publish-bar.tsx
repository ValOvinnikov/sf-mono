import { PublishAction } from '@platform/components/features/content-editor/content-editor-view/components/publish-action/publish-action';
import { CONTENT_PUBLISH_BAR_TEST_ID } from '@platform/constants/content-editor';

import { publishBarVariants } from './publish-bar-variants';

export const PublishBar = () => (
  <div
    className={publishBarVariants()}
    data-testid={CONTENT_PUBLISH_BAR_TEST_ID}
  >
    <PublishAction />
  </div>
);
