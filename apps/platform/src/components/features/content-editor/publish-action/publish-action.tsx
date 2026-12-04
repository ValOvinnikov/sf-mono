'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { PublishProblemsDialog } from '@platform/components/features/content-editor/publish-problems-dialog';
import { SharedChangeDialog } from '@platform/components/features/content-editor/shared-change-dialog';
import { Button } from '@platform/components/shared/button';
import { Text } from '@platform/components/shared/text';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { PUBLISH_SET_CHOICE } from '@platform/constants/content-publish';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { publishActionVariants } from './publish-action-variants';
import { usePublishSet } from './publish-set-context';
import { usePublish } from './use-publish';

export type TPublishActionProps = {
  publish?: TPublishContent;
};

export const PublishAction = ({ publish }: TPublishActionProps) => {
  const { status, draftSave, readOnlyNoticeId, publishContent } =
    useContentDocumentForm();
  const t = useTranslations('contentEditor.publish');
  const tModel = useTranslations('contentModel');
  const publishSet = usePublishSet();
  const {
    isPending,
    hasSectionDraft,
    problems,
    closeProblems,
    sharedChanges,
    closeSharedChanges,
    start,
  } = usePublish(publish ?? publishContent, publishSet);
  const { isAhead } = usePublishDate();
  const hasDraft =
    hasSectionDraft ||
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
      {publishSet && (
        <SharedChangeDialog
          title={t('sharedTitle', {
            count: new Set(
              sharedChanges.flatMap(({ pages }) => pages.map(({ id }) => id)),
            ).size,
          })}
          changes={sharedChanges}
          describeChange={({ title, type }) =>
            t('sharedUsedOn', {
              title: title ?? tModel(contentModelCopy.typeTitle(type)),
            })
          }
          onPublishEverywhere={() => void start(PUBLISH_SET_CHOICE.EVERYWHERE)}
          onCopy={() => void start(PUBLISH_SET_CHOICE.COPY)}
          onClose={closeSharedChanges}
        />
      )}
    </span>
  );
};
