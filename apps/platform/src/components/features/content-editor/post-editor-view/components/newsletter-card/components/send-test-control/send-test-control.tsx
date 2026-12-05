import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { Button } from '@platform/components/shared/button';
import { LockedReason } from '@platform/components/shared/locked-reason';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { POST_FIELD } from '@platform/constants/post-editor';
import type { TSendPostTest } from '@platform/server/content/send-post-test-action';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { SIZE } from '@shinefold/config';
import { readObject } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { useSendPostTest } from './use-send-post-test';

type TSendTestControlProps = {
  sendTest: TSendPostTest;
  planLockReason: TMaybeUndefined<string>;
  isPlanLockExplained: boolean;
};

export const SendTestControl = ({
  sendTest,
  planLockReason,
  isPlanLockExplained,
}: TSendTestControlProps) => {
  const t = useTranslations('postNewsletter.test');
  const { document, language, draftSave } = useContentDocumentForm();
  const reasonId = useId();
  const { send, isSending } = useSendPostTest(sendTest, draftSave.saveNow);
  const hasTitle = !isUndefined(contentDocumentTitle(document, language));
  const hasAddress = hasLength(
    readText(readObject(document[POST_FIELD.SLUG]).current),
  );
  const lockReason =
    planLockReason ??
    (hasTitle && hasAddress ? undefined : t('needsTitleAndAddress'));
  const shownReason =
    planLockReason && isPlanLockExplained ? undefined : lockReason;

  return (
    <>
      <Button
        variant={BUTTON_VARIANT.SECONDARY}
        size={SIZE.SM}
        onClick={send}
        isAriaDisabled={!isUndefined(lockReason)}
        aria-describedby={shownReason && reasonId}
        isPending={isSending}
        pendingLabel={t('sending')}
      >
        {t('send')}
      </Button>
      {shownReason && (
        <LockedReason id={reasonId} isFieldDescription={false}>
          {shownReason}
        </LockedReason>
      )}
    </>
  );
};
