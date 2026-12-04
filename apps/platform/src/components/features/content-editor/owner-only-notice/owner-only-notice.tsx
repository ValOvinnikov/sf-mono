'use client';

import { Alert } from '@platform/components/shared/alert';
import { useViewOnlySection } from '@platform/context/content-viewer-provider';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

type TOwnerOnlyNoticeProps = {
  type: string;
  id?: string;
};

export const OwnerOnlyNotice = ({ type, id }: TOwnerOnlyNoticeProps) => {
  const t = useTranslations('contentEditor.ownerOnly');
  const section = useViewOnlySection(type);

  if (!section) return null;

  return (
    <Alert
      id={id}
      type={ALERT_TYPE.INFO}
      description={t('notice', { section: t(`sections.${section}`) })}
    />
  );
};
