import { DetailList } from '@platform/components/shared/detail-list';
import { TextLink } from '@platform/components/shared/text-link';
import type { TMediaImageUse } from '@platform/server/content/media/media-library-shapes';
import { hasLength } from '@shinefold/utils/primitives';
import { useFormatter, useTranslations } from 'next-intl';
import { Fragment } from 'react';

export type TUsedOnRowProps = {
  uses: TMediaImageUse[];
};

export const UsedOnRow = ({ uses }: TUsedOnRowProps) => {
  const t = useTranslations('contentEditor.media');
  const format = useFormatter();
  const items = uses.map(({ id, title, href }) =>
    href ? (
      <TextLink key={id} href={href}>
        {title}
      </TextLink>
    ) : (
      <Fragment key={id}>{title}</Fragment>
    ),
  );

  return (
    <DetailList.Row label={t('usedOn')}>
      {hasLength(items) ? format.list(items) : t('notUsedYet')}
    </DetailList.Row>
  );
};
