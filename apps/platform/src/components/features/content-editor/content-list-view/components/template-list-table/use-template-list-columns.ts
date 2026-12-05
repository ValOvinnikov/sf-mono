import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import { useTranslations } from 'next-intl';

const { TITLE, DETAIL, ACTION } = DATA_TABLE_PHONE_ROLE;

export const useTemplateListColumns = () => {
  const t = useTranslations('templateList');
  const tList = useTranslations('contentList');

  return [
    {
      key: CONTENT_LIST_COLUMN.TITLE,
      label: t('columnTemplate'),
      phoneRole: TITLE,
    },
    {
      key: CONTENT_LIST_COLUMN.KIND,
      label: t('columnUsedFor'),
      phoneRole: DETAIL,
    },
    {
      key: CONTENT_LIST_COLUMN.USED_BY,
      label: t('columnUsedBy'),
      phoneRole: DETAIL,
    },
    {
      key: CONTENT_LIST_COLUMN.STATUS,
      label: tList('columnStatus'),
      phoneRole: DETAIL,
    },
    {
      key: CONTENT_LIST_COLUMN.ACTIONS,
      label: tList('columnActions'),
      isLabelHidden: true,
      phoneRole: ACTION,
    },
  ];
};
