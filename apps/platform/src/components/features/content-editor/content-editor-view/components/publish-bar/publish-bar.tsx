import { OpenPreviewButton } from '@platform/components/features/content-editor/content-editor-view/components/open-preview-button/open-preview-button';
import { PublishAction } from '@platform/components/features/content-editor/content-editor-view/components/publish-action/publish-action';
import { CONTENT_PUBLISH_BAR_TEST_ID } from '@platform/constants/content-editor';

import { publishBarVariants } from './publish-bar-variants';

type TPublishBarProps = {
  previewHref?: string;
};

export const PublishBar = ({ previewHref }: TPublishBarProps) => (
  <div
    className={publishBarVariants()}
    data-testid={CONTENT_PUBLISH_BAR_TEST_ID}
  >
    {previewHref && <OpenPreviewButton href={previewHref} />}
    <PublishAction />
  </div>
);
