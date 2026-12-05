'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { AiAssistsLeft } from '@platform/components/features/content-editor/post-editor-view/components/ai-assists-left/ai-assists-left';
import { AiMark } from '@platform/components/shared/ai-mark';
import { Button } from '@platform/components/shared/button';
import { SIZE } from '@shinefold/config';
import { hasLength } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { seoCardAiActionsVariants } from './seo-card-ai-actions-variants';

export const SeoCardAiActions = () => {
  const t = useTranslations('postEditor.aiAssist');
  const {
    ai: { seo, allowance, isUsedUp, suggest },
  } = usePostAiAssist();
  const { action, count } = seoCardAiActionsVariants();
  const hasEmptyFields = hasLength(seo.empty) || seo.isWriting;

  return (
    <>
      {hasEmptyFields && (
        <Button
          isAriaDisabled={isUsedUp}
          isPending={seo.isWriting}
          hasPendingSpark={true}
          pendingLabel={t('writing')}
          onClick={() => void suggest(seo.empty)}
          className={action()}
        >
          <AiMark size={SIZE.XS} />
          {t('fillEmpty', { count: seo.empty.length })}
        </Button>
      )}
      <AiAssistsLeft allowance={allowance} className={count()} />
    </>
  );
};
