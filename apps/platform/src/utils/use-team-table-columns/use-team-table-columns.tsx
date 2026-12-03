import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import { TEAM_COLUMN } from '@platform/constants/team-access';
import { useTranslations } from 'next-intl';

import { teamTableColumnsVariants } from './use-team-table-columns-variants';

const PERSON_SHARE = 1.5;
const ACCESS_SHARE = 1.7;

const shareOfRest = (share: number, total: number) =>
  `${(share / total) * 100}%` as const;

export const useTeamTableColumns = (hasStudioAccess: boolean) => {
  const t = useTranslations('teamPage');
  const sharedWidth = PERSON_SHARE + (hasStudioAccess ? ACCESS_SHARE : 0);

  return [
    {
      key: TEAM_COLUMN.PERSON,
      label: t('columnPerson'),
      width: shareOfRest(PERSON_SHARE, sharedWidth),
      phoneRole: DATA_TABLE_PHONE_ROLE.TITLE,
    },
    {
      key: TEAM_COLUMN.ROLE,
      label: t('columnRole'),
      width: '96px' as const,
      phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
    },
    ...(hasStudioAccess
      ? [
          {
            key: TEAM_COLUMN.ACCESS,
            label: t('columnStudioAccess'),
            width: shareOfRest(ACCESS_SHARE, sharedWidth),
            phoneRole: DATA_TABLE_PHONE_ROLE.DETAIL,
          },
        ]
      : []),
    {
      key: TEAM_COLUMN.ACTIONS,
      label: (
        <span className={teamTableColumnsVariants()}>{t('columnActions')}</span>
      ),
      width: '128px' as const,
      phoneRole: DATA_TABLE_PHONE_ROLE.ACTION,
    },
  ];
};
