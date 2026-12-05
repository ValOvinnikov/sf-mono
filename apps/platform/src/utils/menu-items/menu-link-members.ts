import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import type { TSectionMember } from '@platform/utils/section-members/section-members';
import type { TContentDocument } from '@shinefold/config/types';
import { uniqueBy } from 'remeda';

import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
  readMenuItems,
  SUB_ITEMS_FIELD,
} from './menu-items';

export const menuLinkMembers = (
  document: TContentDocument,
): TSectionMember[] => {
  const items = readMenuItems(document[MENU_ITEMS_FIELD]);
  const headerActionId = readReferenceId(document[HEADER_ACTION_FIELD]);

  return uniqueBy(
    [
      ...items.flatMap(({ key, linkId, subItems = [] }) => {
        const itemPrefix = [MENU_ITEMS_FIELD, { _key: key }];

        return [
          ...(linkId ? [{ id: linkId, prefix: itemPrefix }] : []),
          ...subItems.flatMap((sub) =>
            sub.linkId
              ? [
                  {
                    id: sub.linkId,
                    prefix: [...itemPrefix, SUB_ITEMS_FIELD, { _key: sub.key }],
                  },
                ]
              : [],
          ),
        ];
      }),
      ...(headerActionId
        ? [{ id: headerActionId, prefix: [HEADER_ACTION_FIELD] }]
        : []),
    ],
    ({ id }) => id,
  );
};
