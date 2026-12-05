import { OpenPreviewButton } from '@platform/components/features/content-editor/open-preview-button';
import {
  PublishAction,
  useHasDraft,
} from '@platform/components/features/content-editor/publish-action';
import { PublishReason } from '@platform/components/features/content-editor/publish-reason';
import { CONTENT_PUBLISH_BAR_TEST_ID } from '@platform/constants/content-editor';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { publishBarVariants } from './publish-bar-variants';

type TPublishBarProps = {
  previewHref?: string;
};

export const PublishBar = ({ previewHref }: TPublishBarProps) => {
  const t = useTranslations('contentEditor');
  const reasonId = useId();
  const hasDraft = useHasDraft();
  const { root, reason, actions } = publishBarVariants();

  return (
    <div className={root()} data-testid={CONTENT_PUBLISH_BAR_TEST_ID}>
      <PublishReason id={reasonId} isShown={!hasDraft} className={reason()} />
      <div className={actions()}>
        {previewHref && (
          <OpenPreviewButton href={previewHref}>
            {t('openPreview')}
          </OpenPreviewButton>
        )}
        <PublishAction reasonId={reasonId} />
      </div>
    </div>
  );
};
