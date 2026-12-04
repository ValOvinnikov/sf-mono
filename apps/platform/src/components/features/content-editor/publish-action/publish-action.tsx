'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePublishDate } from '@platform/components/features/content-editor/publish-date';
import { PublishProblemsDialog } from '@platform/components/features/content-editor/publish-problems-dialog';
import { SharedChangeDialog } from '@platform/components/features/content-editor/shared-change-dialog';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { PUBLISH_SET_CHOICE } from '@platform/constants/content-publish';
import type { TPublishContent } from '@platform/server/content/publish-content-result';
import type { TSharedChange } from '@platform/server/content/publish-set/publish-set-types';
import { joinIds } from '@platform/utils/join-ids/join-ids';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { publishActionVariants } from './publish-action-variants';
import { usePublishSet } from './publish-set-context';
import { useHasDraft } from './use-has-draft';
import { usePublish } from './use-publish';

const sharedPageCount = (changes: readonly TSharedChange[]) =>
  new Set(changes.flatMap(({ pages }) => pages.map(({ id }) => id))).size;

export type TPublishActionProps = {
  reasonId: string;
  publish?: TPublishContent;
};

export const PublishAction = ({ reasonId, publish }: TPublishActionProps) => {
  const { readOnlyNoticeId, publishContent } = useContentDocumentForm();
  const t = useTranslations('contentEditor.publish');
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const publishSet = usePublishSet();
  const {
    isPending,
    problems,
    closeProblems,
    sharedChanges,
    closeSharedChanges,
    start,
  } = usePublish(publish ?? publishContent, publishSet);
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
      {publishSet && (
        <SharedChangeDialog
          title={t(
            publishSet.copyForThisPage
              ? 'sharedTitle'
              : 'sharedEverywhereTitle',
            { count: sharedPageCount(sharedChanges) },
          )}
          changes={sharedChanges}
          describeChange={
            publishSet.copyForThisPage &&
            (({ title, type }) =>
              t('sharedUsedOn', {
                title: title ?? untitledContentTitle(tEditor, tModel, type),
              }))
          }
          onPublishEverywhere={() => void start(PUBLISH_SET_CHOICE.EVERYWHERE)}
          onCopy={
            publishSet.copyForThisPage &&
            (() => void start(PUBLISH_SET_CHOICE.COPY))
          }
          onClose={closeSharedChanges}
        />
      )}
    </span>
  );
};
