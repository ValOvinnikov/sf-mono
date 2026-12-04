import {
  CONTENT_SECTION,
  type TContentSection,
} from '@platform/constants/content-editor';
import { CONTENT_LIST_COLUMN } from '@platform/constants/content-list';
import { DATA_TABLE_PHONE_ROLE } from '@platform/constants/data-table';
import { useTranslations } from 'next-intl';

const { TITLE, DETAIL, ACTION, HIDDEN } = DATA_TABLE_PHONE_ROLE;

export const useContentListColumns = (
  section: TContentSection,
  hasLanguages: boolean,
) => {
  const t = useTranslations('contentList');
  const hasKind = section === CONTENT_SECTION.REUSABLE_BLOCKS;
  const hasTopic = section === CONTENT_SECTION.POSTS;
  const kindColumn = {
    key: CONTENT_LIST_COLUMN.KIND,
    label: t('columnKind'),
    phoneRole: DETAIL,
  };
  const sectionColumns =
    section === CONTENT_SECTION.REDIRECTS
      ? [
          {
            key: CONTENT_LIST_COLUMN.FROM,
            label: t('columnFrom'),
            phoneRole: TITLE,
          },
          {
            key: CONTENT_LIST_COLUMN.TO,
            label: t('columnTo'),
            phoneRole: DETAIL,
          },
          kindColumn,
          {
            key: CONTENT_LIST_COLUMN.ADDED,
            label: t('columnAdded'),
            phoneRole: DETAIL,
          },
        ]
      : [
          {
            key: CONTENT_LIST_COLUMN.TITLE,
            label: t('columnTitle'),
            phoneRole: TITLE,
          },
          {
            key: CONTENT_LIST_COLUMN.STATUS,
            label: t('columnStatus'),
            phoneRole: DETAIL,
          },
          ...(hasKind ? [kindColumn] : []),
          ...(hasTopic
            ? [
                {
                  key: CONTENT_LIST_COLUMN.TOPIC,
                  label: t('columnTopic'),
                  phoneRole: HIDDEN,
                },
              ]
            : []),
          ...(hasLanguages
            ? [
                {
                  key: CONTENT_LIST_COLUMN.LANGUAGES,
                  label: t('columnLanguages'),
                  phoneRole: DETAIL,
                },
              ]
            : []),
          {
            key: CONTENT_LIST_COLUMN.UPDATED,
            label: t('columnUpdated'),
            phoneRole: DETAIL,
          },
        ];

  return [
    ...sectionColumns,
    {
      key: CONTENT_LIST_COLUMN.ACTIONS,
      label: t('columnActions'),
      isLabelHidden: true,
      phoneRole: ACTION,
    },
  ];
};
