import { Alert } from '@platform/components/shared/alert';
import {
  DRAFT_PREVIEW_REFUSAL,
  type TDraftPreviewRefusal,
} from '@platform/constants/draft-preview';
import { ALERT_TYPE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

const REFUSAL_MESSAGE_KEY = {
  [DRAFT_PREVIEW_REFUSAL.NOT_FOUND]: 'refusalNotFound',
  [DRAFT_PREVIEW_REFUSAL.LANGUAGE_OFF]: 'refusalLanguageOff',
  [DRAFT_PREVIEW_REFUSAL.SUSPENDED]: 'refusalSuspended',
  [DRAFT_PREVIEW_REFUSAL.ARCHIVED]: 'refusalArchived',
  [DRAFT_PREVIEW_REFUSAL.UNAVAILABLE]: 'refusalUnavailable',
} as const satisfies Record<TDraftPreviewRefusal, string>;

type TDraftPreviewRefusalProps = {
  refusal: TDraftPreviewRefusal;
};

export const DraftPreviewRefusal = ({ refusal }: TDraftPreviewRefusalProps) => {
  const t = useTranslations('draftPreview');

  return (
    <Alert
      type={
        refusal === DRAFT_PREVIEW_REFUSAL.UNAVAILABLE
          ? ALERT_TYPE.ERROR
          : ALERT_TYPE.WARNING
      }
      title={t('refusedTitle')}
      description={t(REFUSAL_MESSAGE_KEY[refusal])}
    />
  );
};
