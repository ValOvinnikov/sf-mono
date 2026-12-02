import { STARTER_DOCUMENT_IDS } from '@shinefold/config';
import { toDraftId } from '@shinefold/utils/sanity-document-id';
import { mockSanityDocument } from '@worker/testing/sample-content/fixtures';

import { listEditedIds } from './edited-samples';

const ids = STARTER_DOCUMENT_IDS;

const MOCK_RELEASE_ID = 'spring';

describe(listEditedIds, () => {
  it.each([
    ['changed since seeding', [], { isEdited: true }],
    ['with a pending draft', [toDraftId(ids.BLOG_CTA)], {}],
    [
      'with a pending release version',
      [`versions.${MOCK_RELEASE_ID}.${ids.BLOG_CTA}`],
      {},
    ],
  ])('lists a sample %s as edited', (_label, pendingIds, options) => {
    expect(
      listEditedIds(
        [mockSanityDocument(ids.BLOG_CTA, {}, options)],
        pendingIds,
      ),
    ).toEqual(new Set([ids.BLOG_CTA]));
  });

  it('leaves out a sample unchanged since seeding', () => {
    expect(listEditedIds([mockSanityDocument(ids.BLOG_CTA)], [])).toEqual(
      new Set(),
    );
  });
});
