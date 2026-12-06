import { faker } from '@faker-js/faker';
import { toReference } from '@platform/utils/reference-value/reference-value';
import {
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';
import type { TEmailTemplateBlock } from '@shinefold/db/schema/email-templates';
import { isUndefined } from '@shinefold/utils/primitives';

type TMockTextBlockOverrides = {
  text?: string;
  listItem?: string;
  level?: number;
  marks?: string[];
  style?: string;
};

export const mockTextBlock = ({
  text = faker.lorem.words(3),
  listItem,
  level = 1,
  marks = [],
  style = RICH_TEXT_STYLE.NORMAL,
}: TMockTextBlockOverrides = {}): TEmailTemplateBlock => ({
  _type: 'block',
  _key: faker.string.uuid(),
  style,
  ...(isUndefined(listItem) ? {} : { listItem, level }),
  children: [{ _type: 'span', _key: faker.string.uuid(), text, marks }],
});

type TMockMarkDef = { _type: string; [field: string]: unknown };

export const mockLinkedTextBlock = (
  text: string,
  markDef: TMockMarkDef,
): TEmailTemplateBlock => {
  const markKey = faker.string.alphanumeric(8);

  return {
    _type: 'block',
    _key: faker.string.uuid(),
    style: RICH_TEXT_STYLE.NORMAL,
    markDefs: [{ ...markDef, _key: markKey }],
    children: [
      { _type: 'span', _key: faker.string.uuid(), text, marks: [markKey] },
    ],
  };
};

export const mockBlockObject = (
  type: string,
  fields: Record<string, unknown> = {},
) => ({
  _type: type,
  _key: faker.string.alphanumeric(8),
  ...fields,
});

export const mockBodyImage = (
  assetId: string,
  fields: Record<string, unknown> = {},
) =>
  mockBlockObject(PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE, {
    asset: toReference(assetId),
    ...fields,
  });
