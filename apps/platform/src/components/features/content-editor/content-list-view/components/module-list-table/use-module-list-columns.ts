import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import { useTranslations } from 'next-intl';

const { TITLE, DETAIL, ACTION } = DATA_TABLE_PHONE_ROLE;

export const useModuleListColumns = (hasLanguages: boolean) => {
  const t = useTranslations('moduleList');
  const tList = useTranslations('contentList');

  return [
    {
      key: CONTENT_LIST_COLUMN.TITLE,
      label: t('columnName'),
      phoneRole: TITLE,
    },
    {
      key: CONTENT_LIST_COLUMN.STATUS,
      label: tList('columnStatus'),
      phoneRole: DETAIL,
    },
    {
      key: CONTENT_LIST_COLUMN.KIND,
      label: t('columnType'),
      phoneRole: DETAIL,
    },
    {
      key: CONTENT_LIST_COLUMN.USED_ON,
      label: t('columnUsedOn'),
      phoneRole: DETAIL,
    },
    ...(hasLanguages
      ? [
          {
            key: CONTENT_LIST_COLUMN.LANGUAGES,
            label: tList('columnLanguages'),
            phoneRole: DETAIL,
          },
        ]
      : []),
    {
      key: CONTENT_LIST_COLUMN.ACTIONS,
      label: tList('columnActions'),
      isLabelHidden: true,
      phoneRole: ACTION,
    },
  ];
};
