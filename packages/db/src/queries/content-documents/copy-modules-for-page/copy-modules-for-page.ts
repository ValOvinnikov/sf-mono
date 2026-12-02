import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import {
  findContentWriteRefusals,
  readContentWriteStates,
  type TContentWriteRefusal,
} from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

import { writeCopiedModules } from './copied-modules-write';

export type TCopyModulesForPageResult = TResult<
  { revision: number },
  TContentWriteRefusal[]
>;

async function findCopyRefusals(
  tenantId: string,
  page: TContentDocument,
  revision: number,
  modules: readonly TContentDocument[],
): Promise<TContentWriteRefusal[]> {
  const [pageStates, takenModules] = await Promise.all([
    readContentWriteStates(tenantId, [page._id]),
    readContentWriteStates(
      tenantId,
      modules.map(({ _id }) => _id),
    ),
  ]);
  const pageRefusals = await findContentWriteRefusals(
    tenantId,
    [{ id: page._id, revision }],
    pageStates,
    false,
  );

  return [
    ...pageRefusals,
    ...takenModules.map(({ id }) => ({
      id,
      reason: CONTENT_WRITE_REFUSAL.ID_TAKEN,
    })),
  ];
}

export async function copyModulesForPage(
  tenantId: string,
  page: TContentDocument,
  revision: number,
  modules: readonly TContentDocument[],
  userId: string,
): Promise<TCopyModulesForPageResult> {
  const written = await writeCopiedModules(
    tenantId,
    page,
    revision,
    modules,
    userId,
  );
  if (written) return okResult(written);

  return errorResult(await findCopyRefusals(tenantId, page, revision, modules));
}
