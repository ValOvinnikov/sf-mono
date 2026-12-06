'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import type { TPublishPromptProps } from '@platform/components/features/content-editor/publish-action';
import { AlertDialogShell } from '@platform/components/shared/alert-dialog-shell';
import { Button } from '@platform/components/shared/button';
import { Checkbox } from '@platform/components/shared/checkbox';
import { Text } from '@platform/components/shared/text';
import { AI_PUBLISH_FILL_TEST_ID } from '@platform/constants/ai-assistance';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { difference } from 'remeda';

import { aiPublishDialogVariants } from './ai-publish-dialog-variants';

export const AiPublishDialog = ({
  isOpen,
  actionLabel,
  onClose,
  onPublish,
}: TPublishPromptProps) => {
  const t = useTranslations('postEditor.aiPublish');
  const { document, language } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);
  const {
    ai: { fillable, allowance, fill },
    publishReport,
  } = usePostAiAssist();
  const [isFilling, setIsFilling] = useState(false);
  const [isTicked, setIsTicked] = useState(true);
  const count = fillable.length;
  const { list, row } = aiPublishDialogVariants();

  const close = () => {
    setIsTicked(true);
    onClose();
  };
  const publish = async () => {
    if (isFilling) return;
    if (isTicked) {
      setIsFilling(true);
      const filled = await fill(fillable);
      publishReport.hold({ filled, unfilled: difference(fillable, filled) });
      setIsFilling(false);
    }
    setIsTicked(true);
    onPublish();
  };

  return (
    <AlertDialog.Root
      open={isOpen}
      onOpenChange={(isOpening) => {
        if (!isOpening && !isFilling) close();
      }}
    >
      <AlertDialogShell
        title={t('title', { title })}
        description={t('description', { count })}
        actions={
          <>
            <Button
              variant={BUTTON_VARIANT.SECONDARY}
              isAriaDisabled={isFilling}
              onClick={close}
            >
              {t('cancel')}
            </Button>
            <Button
              variant={BUTTON_VARIANT.PRIMARY}
              isPending={isFilling}
              pendingLabel={t('filling')}
              onClick={() => void publish()}
            >
              {actionLabel}
            </Button>
          </>
        }
      >
        <ul role={ARIA_ROLE.LIST} className={list()}>
          {fillable.map((field) => (
            <li key={field} className={row()}>
              <span>{t('fieldName', { field })}</span>
              <Text variant="meta">{t('cardName', { field })}</Text>
            </li>
          ))}
        </ul>
        <Checkbox
          isChecked={isTicked}
          onCheckedChange={setIsTicked}
          isDisabled={isFilling}
          label={t('fill', { count })}
          dataTestId={AI_PUBLISH_FILL_TEST_ID}
        />
        <Text variant="meta">
          {t('cost', {
            count: Math.min(count, allowance.left),
            left: allowance.left,
          })}
        </Text>
      </AlertDialogShell>
    </AlertDialog.Root>
  );
};
