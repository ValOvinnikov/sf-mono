'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { Text } from '@platform/components/shared/text';
import { POST_FIELD } from '@platform/constants/post-editor';
import { pageAddress } from '@platform/utils/page-address/page-address';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { readObject, readTextBlocks } from '@shinefold/config/content-model';
import { countBlockWords } from '@shinefold/utils/portable-text';
import { hasLength } from '@shinefold/utils/primitives';
import { toReadingTimeMinutes } from '@shinefold/utils/reading-time';
import { useTranslations } from 'next-intl';

import { addressLineVariants } from './address-line-variants';

export const AddressLine = () => {
  const t = useTranslations('postEditor');
  const {
    document,
    site: { address: siteAddress },
  } = useContentDocumentForm();
  const slug = readText(readObject(document[POST_FIELD.SLUG]).current);
  const address = hasLength(slug)
    ? pageAddress(siteAddress, POST_PAGE_TYPE, slug)
    : undefined;
  const readingTime = t('readingTime', {
    count: toReadingTimeMinutes(
      countBlockWords(readTextBlocks(document[POST_FIELD.CONTENT])),
    ),
  });

  return (
    <Text as="span" variant="meta">
      {address
        ? t.rich('addressLine', {
            address,
            readingTime,
            mono: (chunks) => (
              <span className={addressLineVariants()}>{chunks}</span>
            ),
          })
        : readingTime}
    </Text>
  );
};
