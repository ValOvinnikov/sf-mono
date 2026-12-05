'use client';

import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-form';
import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { Card } from '@platform/components/shared/card';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { SEO_AI_FOOTER_TEST_ID } from '@platform/constants/ai-assistance';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { POST_SEARCH_AND_SHARING_FIELDS } from '@platform/constants/post-editor';
import { useTranslations } from 'next-intl';

import { SeoCardAiActions } from './components/seo-card-ai-actions/seo-card-ai-actions';

export const SeoCard = () => {
  const t = useTranslations('postEditor');
  const {
    ai: { seo },
  } = usePostAiAssist();

  return (
    <ContentDocumentCard
      title={t('searchAndSharing')}
      fieldNames={POST_SEARCH_AND_SHARING_FIELDS}
      isCollapsible={true}
      trailing={
        seo.toReviewCount > 0 && (
          <StatusBadge tone={BADGE_TONE.BRAND} hasDot={false}>
            {t('aiAssist.toReview', { count: seo.toReviewCount })}
          </StatusBadge>
        )
      }
      footer={
        seo.isOffered && (
          <Card.Footer canWrap={true} dataTestId={SEO_AI_FOOTER_TEST_ID}>
            <SeoCardAiActions />
          </Card.Footer>
        )
      }
    />
  );
};
