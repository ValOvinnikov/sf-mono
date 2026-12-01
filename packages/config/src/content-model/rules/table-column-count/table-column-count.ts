import {
  readMembers,
  readObject,
  reportWhen,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';

import { TABLE_COLUMN_WARNING_THRESHOLD } from '@shinefold/config/constants';

export const checkTableColumnCount: TRuleCheck = ({ value }) =>
  reportWhen(
    readMembers(readObject(value).rows).some(
      (row) =>
        readMembers(readObject(row).cells).length >=
        TABLE_COLUMN_WARNING_THRESHOLD,
    ),
    { limit: TABLE_COLUMN_WARNING_THRESHOLD },
  );
