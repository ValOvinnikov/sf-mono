import { FOOTER_TYPE } from '@platform/constants/content-editor';
import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import type { TSectionMember } from '@platform/utils/section-members/section-members';
import type { TContentPath } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { uniqueBy } from 'remeda';

import {
  FOOTER_FINE_PRINT_FIELD,
  FOOTER_GROUPS_FIELD,
  FOOTER_SOCIAL_FIELD,
  LINK_GROUP_LINKS_FIELD,
} from './footer-fields';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
  readMenuItems,
  SUB_ITEMS_FIELD,
} from './menu-items';

const keyedLinkMembers = (
  value: unknown,
  prefix: TContentPath,
  nestedField?: string,
): TSectionMember[] =>
  readMenuItems(value).flatMap(({ key, linkId, subItems = [] }) => {
    const memberPrefix = [...prefix, { _key: key }];
    const nested = nestedField
      ? subItems.flatMap((sub) =>
          sub.linkId
            ? [
                {
                  id: sub.linkId,
                  prefix: [...memberPrefix, nestedField, { _key: sub.key }],
                },
              ]
            : [],
        )
      : [];

    return [
      ...(linkId ? [{ id: linkId, prefix: memberPrefix }] : []),
      ...nested,
    ];
  });

const menuLinkMembers = (document: TContentDocument): TSectionMember[] => {
  const headerActionId = readReferenceId(document[HEADER_ACTION_FIELD]);

  return [
    ...keyedLinkMembers(
      document[MENU_ITEMS_FIELD],
      [MENU_ITEMS_FIELD],
      SUB_ITEMS_FIELD,
    ),
    ...(headerActionId
      ? [{ id: headerActionId, prefix: [HEADER_ACTION_FIELD] }]
      : []),
  ];
};

const groupLinkMembers = (value: unknown): TSectionMember[] =>
  readReferenceMembers(value).flatMap(({ _key: key, ...group }) =>
    isString(key)
      ? keyedLinkMembers(group[LINK_GROUP_LINKS_FIELD], [
          FOOTER_GROUPS_FIELD,
          { _key: key },
          LINK_GROUP_LINKS_FIELD,
        ])
      : [],
  );

const footerLinkMembers = (document: TContentDocument): TSectionMember[] => [
  ...groupLinkMembers(document[FOOTER_GROUPS_FIELD]),
  ...keyedLinkMembers(document[FOOTER_SOCIAL_FIELD], [FOOTER_SOCIAL_FIELD]),
  ...keyedLinkMembers(document[FOOTER_FINE_PRINT_FIELD], [
    FOOTER_FINE_PRINT_FIELD,
  ]),
];

export const linkSetMembers = (document: TContentDocument): TSectionMember[] =>
  uniqueBy(
    document._type === FOOTER_TYPE
      ? footerLinkMembers(document)
      : menuLinkMembers(document),
    ({ id }) => id,
  );
