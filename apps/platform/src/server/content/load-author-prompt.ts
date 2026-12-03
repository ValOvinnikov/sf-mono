import 'server-only';

import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { getSession } from '@platform/server/auth/auth';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { hasAuthorField } from '@platform/utils/author-field/author-field';
import {
  contentTitlePathsByType,
  contentTitleText,
} from '@platform/utils/content-document-title/content-document-title';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { PERSON_ROLE_FIELD } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';

type TAuthorOption = {
  id: string;
  name: string;
  role: TMaybeUndefined<string>;
};

export type TAuthorPrompt = {
  people: TAuthorOption[];
  accountName: TMaybeUndefined<string>;
};

const listPeople = async ({ tenant }: TTenantMembershipContext) => {
  const rows = await queries.contentDocuments.listContentDocumentRows(
    tenant.id,
    contentTitlePathsByType([PERSON_TYPE]),
    {
      [PERSON_TYPE]: {
        [PERSON_ROLE_FIELD]: {
          path: PERSON_ROLE_FIELD,
          copy: CONTENT_COPY.DRAFT,
        },
      },
    },
  );

  return rows.flatMap(({ id, title, values }): TAuthorOption[] => {
    const name = contentTitleText(title, tenant.locale);

    return name
      ? [
          {
            id,
            name,
            role: contentTitleText(values?.[PERSON_ROLE_FIELD], tenant.locale),
          },
        ]
      : [];
  });
};

export const loadAuthorPrompt = async (
  context: TTenantMembershipContext,
  { section }: TContentListTarget,
): Promise<TMaybeUndefined<TAuthorPrompt>> => {
  const { tenant, membership, viewer } = context;
  if (
    viewer.isOperator ||
    tenant.isArchived ||
    !CONTENT_SECTION_EDITORS[section].types.some(hasAuthorField)
  ) {
    return undefined;
  }

  const personId = await queries.memberships.getMemberAuthorPersonId(
    tenant.id,
    membership.userId,
  );
  if (personId) return undefined;

  const [people, session] = await Promise.all([
    listPeople(context),
    getSession(),
  ]);

  return { people, accountName: session?.user?.name ?? undefined };
};
