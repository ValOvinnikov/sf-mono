import { POST_FIELD, SEO_FIELD_NAME } from '@platform/constants/post-editor';
import { mockPostDocument } from '@platform/testing/content-editor/fixtures';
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
