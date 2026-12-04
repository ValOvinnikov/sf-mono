'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { PublishProblemsDialog } from '@platform/components/features/content-editor/publish-problems-dialog';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { publishActionVariants } from './publish-action-variants';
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
  const reasonId = useId();
  const { root, button, reason } = publishActionVariants({
    hasReason: !hasDraft,
  });

  return (
    <span className={root()}>
      <Button
        className={button()}
        variant={BUTTON_VARIANT.PRIMARY}
        size={SIZE.LG}
        isAriaDisabled={!hasDraft || Boolean(readOnlyNoticeId)}
        aria-describedby={joinIds(readOnlyNoticeId, !hasDraft && reasonId)}
        isPending={isPending}
        pendingLabel={isAhead ? t('scheduling') : t('publishing')}
        onClick={() => void start()}
      >
        {t(isAhead ? 'scheduleAction' : 'publishAction')}
      </Button>
      {!hasDraft && (
        <Text as="span" variant="meta" id={reasonId} className={reason()}>
          {t('nothingToPublish')}
        </Text>
      )}
      <PublishProblemsDialog problems={problems} onClose={closeProblems} />
    </span>
  );
};
