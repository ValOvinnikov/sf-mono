import {
  CONTENT_SECTION,
  FOOTER_TYPE,
  NAVIGATION_TYPE,
} from '@platform/constants/content-editor';
import {
  MOCK_BIO_FIELD,
  MOCK_REFERRER_ID,
  MOCK_REFERRER_NAME,
  mockDocumentInUsePlace,
} from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_MEMBER_KEY,
  MOCK_OTHER_MEMBER_KEY,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_LANDING_TEMPLATE_TYPE,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import {
  HEADER_ACTION_FIELD,
  MENU_LINK_FIELD,
} from '@platform/utils/menu-items/menu-items';
import {
  LOCALE_ISO_CODES,
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { HERO_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';

import { documentInUsePlaces } from './document-in-use-places';

const PROFILE_PAGE_FIELD = 'profilePage';

const mockBioLinking = () => [
  {
    _key: LOCALE_ISO_CODES.EN,
    language: LOCALE_ISO_CODES.EN,
    value: [
      {
        _key: MOCK_MEMBER_KEY,
        _type: 'block',
        markDefs: [
          {
            _key: MOCK_OTHER_MEMBER_KEY,
            _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
            link: mockReference(MOCK_CONTENT_DOCUMENT_ID),
          },
        ],
      },
    ],
  },
];

const mockReferrer = (fields: Record<string, unknown>) =>
  mockPersonDocument({
    _id: MOCK_REFERRER_ID,
    name: MOCK_REFERRER_NAME,
    ...fields,
  });

const placesIn = (...copies: TContentDocument[]) =>
  documentInUsePlaces(copies, MOCK_CONTENT_DOCUMENT_ID, LOCALE_ISO_CODES.EN);

describe(documentInUsePlaces, () => {
  it('names a link inside rich text by the rich-text field', () => {
    expect(placesIn(mockReferrer({ bio: mockBioLinking() }))).toEqual([
      mockDocumentInUsePlace({ fieldPath: MOCK_BIO_FIELD }),
    ]);
  });

  it('lists each field once when the draft and published copies share it', () => {
    const copy = mockReferrer({
      [PROFILE_PAGE_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
    });

    expect(placesIn(copy, copy)).toEqual([
      mockDocumentInUsePlace({
        fieldCopyKey: contentFieldCopyKey(PERSON_TYPE, PROFILE_PAGE_FIELD),
        fieldPath: PROFILE_PAGE_FIELD,
      }),
    ]);
  });

  it('lists nothing for a weak reference', () => {
    expect(
      placesIn(
        mockReferrer({
          [PROFILE_PAGE_FIELD]: {
            ...mockReference(MOCK_CONTENT_DOCUMENT_ID),
            _weak: true,
          },
        }),
      ),
    ).toEqual([]);
  });

  it('opens a menu place in the navigation section', () => {
    const [place] = placesIn({
      _id: MOCK_REFERRER_ID,
      _type: NAVIGATION_TYPE,
      [HEADER_ACTION_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
    });

    expect(place).toMatchObject({
      type: NAVIGATION_TYPE,
      section: CONTENT_SECTION.NAVIGATION,
    });
  });

  it('opens a small-print place in the footer section', () => {
    const [place] = placesIn({
      _id: MOCK_REFERRER_ID,
      _type: FOOTER_TYPE,
      finePrint: [
        {
          _key: MOCK_MEMBER_KEY,
          _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
          [MENU_LINK_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
        },
      ],
    });

    expect(place).toMatchObject({
      type: FOOTER_TYPE,
      section: CONTENT_SECTION.FOOTER,
    });
  });

  it('lists a document no section edits, with no section to open', () => {
    const [place] = placesIn({
      _id: MOCK_REFERRER_ID,
      _type: MOCK_LANDING_TEMPLATE_TYPE,
      [HERO_FIELD]: mockReference(MOCK_CONTENT_DOCUMENT_ID),
    });

    expect(place).toMatchObject({
      type: MOCK_LANDING_TEMPLATE_TYPE,
      section: undefined,
    });
  });
});
