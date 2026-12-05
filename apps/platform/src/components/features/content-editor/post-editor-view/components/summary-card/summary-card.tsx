'use client';

import { AiAssistsLeft } from '@platform/components/features/content-editor/post-editor-view/components/ai-assists-left/ai-assists-left';
import { SummaryDialog } from '@platform/components/features/content-editor/post-editor-view/components/summary-dialog/summary-dialog';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import { Button } from '@platform/components/shared/button';
import { Card } from '@platform/components/shared/card';
import { Spinner } from '@platform/components/shared/spinner';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import {
  POST_SUMMARY_STATE,
  type TPostSummaryState,
} from '@platform/constants/post-summary';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { WriteSummaryControl } from './components/write-summary-control/write-summary-control';
import { summaryCardVariants } from './summary-card-variants';
import { useSummaryCard } from './use-summary-card';

type TSummaryCardProps = {
  summary: TPostSummaryControl;
  isArchived: boolean;
};

const ACTION_KEY: Record<
  TPostSummaryState,
  'review' | 'edit' | 'writeYourself'
> = {
  [POST_SUMMARY_STATE.BEFORE_FIRST_PUBLISH]: 'writeYourself',
  [POST_SUMMARY_STATE.WAITING_TO_GO_LIVE]: 'writeYourself',
  [POST_SUMMARY_STATE.WRITING]: 'writeYourself',
  [POST_SUMMARY_STATE.TO_REVIEW]: 'review',
  [POST_SUMMARY_STATE.HAS_SUMMARY]: 'edit',
  [POST_SUMMARY_STATE.NO_SUMMARY]: 'writeYourself',
};

export const SummaryCard = ({ summary, isArchived }: TSummaryCardProps) => {
  const t = useTranslations('postEditor.summary');
  const card = useSummaryCard(summary);
  const {
    state,
    current: { wordCount, allowance, isAiOff },
    save,
  } = summary;
  const { body, allowance: allowanceSlot } = summaryCardVariants();
  const isWriting = state === POST_SUMMARY_STATE.WRITING;
  const isCounted = isArchived || state === POST_SUMMARY_STATE.HAS_SUMMARY;

  const note = () => {
    if (isCounted) return t('wordCount', { count: wordCount });
    if (isWriting) return undefined;
    return t(`notes.${state}`);
  };

  return (
    <>
      <Card>
        <Card.Header
          title={t('title')}
          supportingText={note()}
          actions={
            state === POST_SUMMARY_STATE.TO_REVIEW && (
              <StatusBadge tone={BADGE_TONE.WARN}>
                {t('notPublished')}
              </StatusBadge>
            )
          }
        />
        <Card.Body className={body()}>
          {!isArchived && (
            <Button size={SIZE.SM} onClick={() => void card.openDialog()}>
              {t(ACTION_KEY[state])}
            </Button>
          )}
          {isWriting && <Spinner label={t('writing')} hasLabel={true} />}
          {!isAiOff && !isArchived && !isWriting && (
            <WriteSummaryControl summary={summary} />
          )}
          {!isAiOff && (
            <AiAssistsLeft allowance={allowance} className={allowanceSlot()} />
          )}
        </Card.Body>
      </Card>
      <SummaryDialog
        key={card.openCount}
        isOpen={card.isDialogOpen}
        stored={card.stored}
        save={save}
        onClose={card.closeDialog}
        onSaved={card.finishSaving}
      />
    </>
  );
};
