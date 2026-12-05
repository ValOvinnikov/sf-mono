import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
import {
  mockContentReferences,
  mockReferenceCandidate,
} from '@platform/testing/content-editor/reference-fixtures';
import { toReference } from '@platform/utils/reference-value/reference-value';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { AI_SUGGESTED_FIELDS_FIELD } from '@shinefold/config/content-model/fields';
import { type Locator, userEvent } from 'vitest/browser';

export const MOCK_BOARD_ALLOWANCE = { left: 183, total: 200 };

const MOCK_META_TITLE = 'Pricing, explained | Northwind';

const MOCK_SUGGESTED_DESCRIPTION =
  'See what each Northwind plan includes, what it costs, and the point at which Free stops being enough.';

export const mockSuggestedSeoDocument = () =>
  mockPostDocument({
    [POST_FIELD.SEO]: {
      [SEO_FIELD_NAME.META_TITLE]: MOCK_META_TITLE,
      [SEO_FIELD_NAME.META_DESCRIPTION]: MOCK_SUGGESTED_DESCRIPTION,
    },
    [AI_SUGGESTED_FIELDS_FIELD]: [AI_ASSIST_FIELD.META_DESCRIPTION],
  });

export const MOCK_BOARD_TOPIC = mockReferenceCandidate({
  type: 'blog_topic',
  title: 'Product',
});

const MOCK_BOARD_CHOSEN_TAG = mockReferenceCandidate({
  type: 'blog_tag',
  title: 'pricing',
});

export const MOCK_BOARD_SUGGESTED_TAGS = ['plans', 'billing'].map((title) =>
  mockReferenceCandidate({ type: 'blog_tag', title }),
);

export const MOCK_BOARD_TERM_REFERENCES = mockContentReferences({
  [MOCK_BOARD_CHOSEN_TAG.id]: MOCK_BOARD_CHOSEN_TAG,
});

export const mockBoardTaggedDocument = () =>
  mockPostDocument({
    [POST_FIELD.TAGS]: [
      {
        ...toReference(MOCK_BOARD_CHOSEN_TAG.id),
        _key: MOCK_BOARD_CHOSEN_TAG.id,
      },
    ],
  });

export const clickThenUnhover = async (target: Locator) => {
  await userEvent.click(target);
  await userEvent.unhover(target);
};

export const openFold = async (trigger: Locator) => {
  await clickThenUnhover(trigger);
  await Promise.all(
    document.getAnimations().map((animation) => animation.finished),
  );
};
