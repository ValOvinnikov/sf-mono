import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';

export const migrationStateType = contentType({
  name: 'migrationState',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    field.array('applied', {
      of: [
        field.object('appliedMigration', {
          fields: [
            field.string('id'),
            field.datetime('runAt'),
            field.string('sha'),
          ],
        }),
      ],
    }),
  ],
});
