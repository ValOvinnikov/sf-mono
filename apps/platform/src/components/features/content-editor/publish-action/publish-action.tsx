'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { PublishProblemsDialog } from '@platform/components/features/content-editor/publish-problems-dialog';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { publishActionVariants } from './publish-action-variants';
import { useHasDraft } from './use-has-draft';
import { usePublish } from './use-publish';

export type TPublishActionProps = {
  reasonId: string;
  publish?: TPublishContent;
};

export const PublishAction = ({ reasonId, publish }: TPublishActionProps) => {
  const { readOnlyNoticeId, publishContent } = useContentDocumentForm();
  const t = useTranslations('contentEditor.publish');
  const { isPending, problems, closeProblems, start } = usePublish(
    publish ?? publishContent,
  );
  const { isAhead } = usePublishDate();
  const hasDraft = useHasDraft();
  const { root, button } = publishActionVariants();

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
      <PublishProblemsDialog problems={problems} onClose={closeProblems} />
    </span>
  );
};
