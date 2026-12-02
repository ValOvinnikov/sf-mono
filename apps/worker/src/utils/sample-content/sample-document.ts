import type { SanityDocument } from '@sanity/client';
import type { TContentDocument } from '@shinefold/config/types';

export type TSampleDocument<TRevision> = {
  id: string;
  revision: TRevision;
  copies: TContentDocument[];
};

export function fromSanityDocument(
  document: SanityDocument,
): TSampleDocument<string> {
  return { id: document._id, revision: document._rev, copies: [document] };
}
