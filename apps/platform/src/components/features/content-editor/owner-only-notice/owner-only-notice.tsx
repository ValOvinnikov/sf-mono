import { Alert } from '@platform/components/shared/alert';
import type { TOwnerOnlySection } from '@platform/constants/content-permissions';
import { ALERT_TYPE } from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';

type TOwnerOnlyNoticeProps = {
  section: TOwnerOnlySection;
  id?: string;
};

export const OwnerOnlyNotice = ({ section, id }: TOwnerOnlyNoticeProps) => {
  const t = useTranslations('contentEditor.ownerOnly');

  return (
    <Alert
      id={id}
      type={ALERT_TYPE.INFO}
      description={t('notice', { section: t(`sections.${section}`) })}
    />
  );
};
