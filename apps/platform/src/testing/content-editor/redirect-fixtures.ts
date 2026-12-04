import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockContentListEntry } from '@platform/testing/content-editor/list-fixtures';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import { LOCALE_ISO_CODES, REDIRECT_STATUS } from '@shinefold/config/constants';
import {
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_SOURCE_FIELD,
  REDIRECT_STATUS_FIELD,
} from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

const redirectFaker = createMockFaker(8490);

export const MOCK_REDIRECT_TYPE_NAME = 'redirect';
export const MOCK_REDIRECT_SOURCE = `/${redirectFaker.lorem.slug()}`;
export const MOCK_REDIRECT_DESTINATION = `/${redirectFaker.lorem.slug()}`;
export const MOCK_REDIRECT_SAVER_NAME = redirectFaker.person.fullName();

export const mockRedirectValues = (
  overrides: Record<string, unknown> = {},
): Record<string, unknown> => ({
  [REDIRECT_SOURCE_FIELD]: MOCK_REDIRECT_SOURCE,
  [REDIRECT_DESTINATION_FIELD]: MOCK_REDIRECT_DESTINATION,
  [REDIRECT_IS_PREFIX_FIELD]: false,
  [REDIRECT_STATUS_FIELD]: REDIRECT_STATUS.PERMANENT,
  ...overrides,
});

export const mockRedirectListEntry = (
  values: Record<string, unknown> = {},
  overrides: Partial<TContentListRow> = {},
): TContentListRow =>
  mockContentListEntry({
    type: MOCK_REDIRECT_TYPE_NAME,
    title: MOCK_REDIRECT_SOURCE,
    updatedByName: MOCK_REDIRECT_SAVER_NAME,
    values: mockRedirectValues(values),
    ...overrides,
  });

export const mockRedirectDocument = (
  values: Record<string, unknown> = {},
): TContentDocument => ({
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: MOCK_REDIRECT_TYPE_NAME,
  language: LOCALE_ISO_CODES.EN,
  ...mockRedirectValues(values),
});

export const mockAutomaticRedirectDocument = (): TContentDocument =>
  mockRedirectDocument({ [REDIRECT_IS_AUTOMATIC_FIELD]: true });
