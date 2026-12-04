import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';

import { usePublishDate } from './use-publish-date';

export const useDocumentStatusNow = () => {
  const { status, publishedAt } = useContentDocumentForm();
  const { isAheadOfNow } = usePublishDate();
  const hasGoneLive =
    status === CONTENT_DOCUMENT_STATUS.SCHEDULED &&
    !(publishedAt && isAheadOfNow(publishedAt));

  return {
    status: hasGoneLive ? CONTENT_DOCUMENT_STATUS.PUBLISHED : status,
    publishedAt,
  };
};
