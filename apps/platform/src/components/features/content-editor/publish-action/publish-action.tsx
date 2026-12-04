'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { PublishProblemsDialog } from '@platform/components/features/content-editor/publish-problems-dialog';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { usePublish } from './use-publish';

export type TPublishActionProps = {
  publish?: TPublishContent;
};

export const PublishAction = ({ publish }: TPublishActionProps) => {
  const { status, draftSave, readOnlyNoticeId, publishContent } =
    useContentDocumentForm();
  const t = useTranslations('contentEditor.publish');
  const { isPending, problems, closeProblems, start } = usePublish(
    publish ?? publishContent,
  );
  const { isAhead } = usePublishDate();
  const hasDraft =
    !isLiveContentStatus(status) ||
    draftSave.state !== CONTENT_DRAFT_SAVE_STATE.SAVED;

  return (
    <>
      <Button
        variant={BUTTON_VARIANT.PRIMARY}
        size={SIZE.LG}
        isAriaDisabled={!hasDraft || Boolean(readOnlyNoticeId)}
        aria-describedby={readOnlyNoticeId}
        isPending={isPending}
        pendingLabel={isAhead ? t('scheduling') : t('publishing')}
        onClick={() => void start()}
      >
        {hasDraft
          ? t(isAhead ? 'scheduleAction' : 'publishAction')
          : t('nothingToPublish')}
      </Button>
      <PublishProblemsDialog problems={problems} onClose={closeProblems} />
    </>
  );
};
