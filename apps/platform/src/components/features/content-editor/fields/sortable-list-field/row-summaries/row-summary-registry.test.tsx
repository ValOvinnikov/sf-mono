import { ContentField } from '@platform/components/features/content-editor/content-document-form/content-field/content-field';
import { SUMMARY_JOINER } from '@platform/constants/summary';
import messages from '@platform/i18n/messages/en.json';
import { mockLocalizedString } from '@platform/testing/content-editor/fixtures';
import {
  buttonNamed,
  listRows,
  listRowTitles,
} from '@platform/testing/content-editor/list-rows';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  MOCK_FEATURE_TEXT,
  MOCK_HIGHLIGHT_LABEL,
  MOCK_LOGO_NAME,
  MOCK_LONG_TIER_NAME,
  MOCK_OTHER_FEATURE_TEXT,
  MOCK_OTHER_TIER_NAME,
  MOCK_PRICE_LABEL,
  MOCK_STAT_LABEL,
  MOCK_STAT_VALUE,
  MOCK_TIER_NAME,
  MOCK_TIMELINE_HEADING,
  MOCK_TIMELINE_MARKER,
  mockLogoItem,
  mockModuleDocument,
  mockPricingFeature,
  mockPricingPrice,
  mockPricingTier,
  mockStat,
  mockTimelineItem,
  REPEATER,
} from '@platform/testing/content-editor/repeater-fixtures';
import { screen, within } from '@platform/testing/custom-render';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import {
  CURRENCY,
  LOCALE_ISO_CODES,
  PRICE_PERIOD,
} from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { createTranslator } from 'next-intl';

const t = createTranslator({ locale: LOCALE_ISO_CODES.EN, messages });
const listCopy = messages.sortableListField;
const summaryCopy = listCopy.rowSummary;
const { contentModel } = messages;
const { fields: TIER_FIELDS } = contentModel.pricingTier;
const MOCK_EURO_PRICE = '€12';
const MOCK_FREE_PRICE = '€0';
const pricePerPeriod = (period: string) =>
  t('sortableListField.rowSummary.pricePerPeriod', {
    price: MOCK_EURO_PRICE,
    period,
  });
const MOCK_MONTHLY_PRICE = pricePerPeriod(summaryCopy.periods.MONTH);
const JOINED_TIMELINE_TITLE = [
  MOCK_TIMELINE_MARKER,
  MOCK_TIMELINE_HEADING,
].join(SUMMARY_JOINER);
const JOINED_STAT_TITLE = [MOCK_STAT_VALUE, MOCK_STAT_LABEL].join(
  SUMMARY_JOINER,
);

const { PRICING, TIMELINE, STATS, LOGO_WALL } = REPEATER;

const mockHighlightedTier = () =>
  mockPricingTier({
    highlightLabel: mockLocalizedString(MOCK_HIGHLIGHT_LABEL),
  });
const mockOtherTier = () =>
  mockPricingTier({ name: mockLocalizedString(MOCK_OTHER_TIER_NAME) });

const renderRepeater = (
  { type, list }: { type: string; list: string },
  members: readonly TContentValue[],
) =>
  renderInContentDocumentForm(<ContentField path={[list]} />, {
    document: mockModuleDocument(type, list, members),
    siteCurrency: CURRENCY.EUR,
  });

const regionNamed = (name: string) => screen.getByRole('region', { name });

let user: UserEvent;

beforeEach(() => {
  user = userEvent.setup();
});

describe('row summaries', () => {
  it.each([
    [
      'the tier name and its first price',
      PRICING,
      mockPricingTier(),
      [MOCK_TIER_NAME, MOCK_MONTHLY_PRICE],
    ],
    [
      'a yearly price with its period',
      PRICING,
      mockPricingTier({
        prices: [mockPricingPrice({ period: PRICE_PERIOD.YEAR })],
      }),
      [pricePerPeriod(summaryCopy.periods.YEAR)],
    ],
    [
      'a free price without its period',
      PRICING,
      mockPricingTier({ prices: [mockPricingPrice({ amount: 0 })] }),
      [MOCK_FREE_PRICE],
    ],
    [
      'a starting-at price with From',
      PRICING,
      mockPricingTier({ prices: [mockPricingPrice({ isStartingAt: true })] }),
      [
        t('sortableListField.rowSummary.startingAt', {
          price: MOCK_MONTHLY_PRICE,
        }),
      ],
    ],
    [
      'the price wording when the tier has no price',
      PRICING,
      mockPricingTier({
        prices: undefined,
        priceLabel: mockLocalizedString(MOCK_PRICE_LABEL),
      }),
      [MOCK_TIER_NAME, MOCK_PRICE_LABEL],
    ],
    [
      'a long tier name whole',
      PRICING,
      mockPricingTier({ name: mockLocalizedString(MOCK_LONG_TIER_NAME) }),
      [MOCK_LONG_TIER_NAME],
    ],
    [
      'an empty tier as untitled',
      PRICING,
      mockPricingTier({ name: undefined }),
      [summaryCopy.untitledTier],
    ],
    [
      'the marker and heading of a timeline step',
      TIMELINE,
      mockTimelineItem(),
      [JOINED_TIMELINE_TITLE],
    ],
    [
      'an empty timeline step as untitled',
      TIMELINE,
      mockTimelineItem({ marker: undefined, heading: undefined }),
      [summaryCopy.untitledItem],
    ],
    ['the value and label of a stat', STATS, mockStat(), [JOINED_STAT_TITLE]],
    [
      'an empty stat as untitled',
      STATS,
      mockStat({ value: undefined, label: undefined }),
      [summaryCopy.untitledStat],
    ],
    ['the name of a logo', LOGO_WALL, mockLogoItem(), [MOCK_LOGO_NAME]],
    [
      'an empty logo as untitled',
      LOGO_WALL,
      mockLogoItem({ name: undefined }),
      [summaryCopy.untitledLogo],
    ],
  ])('shows %s', (_case, repeater, member, texts) => {
    renderRepeater(repeater, [member]);
    const [row] = listRows();
    const shown = texts.map((text) => within(row!).queryByText(text));

    expect(shown).not.toContain(null);
  });

  it.each([
    [PRICING, listCopy.addTier],
    [TIMELINE, listCopy.addItem],
    [STATS, listCopy.addStat],
    [LOGO_WALL, listCopy.addLogo],
  ])('names the add row for its members', (repeater, addLabel) => {
    renderRepeater(repeater, []);
    const add = buttonNamed(addLabel);

    expect(add).toBeInTheDocument();
  });

  describe('with one highlighted tier', () => {
    beforeEach(() => {
      renderRepeater(PRICING, [mockHighlightedTier(), mockOtherTier()]);
    });

    it('marks the highlighted tier and no other', () => {
      const [highlighted, plain] = listRows();
      const badge = within(highlighted!).getByText(summaryCopy.highlighted);
      const otherBadge = within(plain!).queryByText(summaryCopy.highlighted);

      expect(badge).toBeVisible();
      expect(otherBadge).not.toBeInTheDocument();
    });

    it('shows the one-highlighted-tier problem once a second is highlighted', async () => {
      const [, secondEdit] = screen.getAllByRole('button', {
        name: (name) => name.startsWith(listCopy.edit),
      });

      await user.click(secondEdit!);
      const highlightLabel = screen.getByRole('textbox', {
        name: TIER_FIELDS.highlightLabel.label,
      });
      await user.type(highlightLabel, MOCK_HIGHLIGHT_LABEL);
      await user.keyboard(USER_EVENT_KEY.TAB);
      const problem = screen.getByText(
        contentModel.rules.PRICING_SINGLE_HIGHLIGHTED_TIER,
      );

      expect(problem).toBeVisible();
    });
  });

  describe('when a tier is open', () => {
    beforeEach(async () => {
      renderRepeater(PRICING, [
        mockPricingTier({
          features: [
            mockPricingFeature(MOCK_FEATURE_TEXT),
            mockPricingFeature(MOCK_OTHER_FEATURE_TEXT),
          ],
        }),
      ]);
      await user.click(
        buttonNamed(t('sortableListField.editItem', { title: MOCK_TIER_NAME })),
      );
    });

    it('offers to add a price and a feature', () => {
      const form = screen.getByRole('group', { name: MOCK_TIER_NAME });
      const addPrice = within(form).getByRole('button', {
        name: listCopy.addPrice,
      });
      const addFeature = within(form).getByRole('button', {
        name: listCopy.addFeature,
      });

      expect(addPrice).toBeInTheDocument();
      expect(addFeature).toBeInTheDocument();
    });

    it('reorders its features', async () => {
      const moveDown = buttonNamed(
        t('sortableRows.moveDown', { title: MOCK_FEATURE_TEXT }),
      );

      await user.click(moveDown);
      const features = regionNamed(TIER_FIELDS.features.label);

      expect(listRowTitles(features)).toEqual([
        MOCK_OTHER_FEATURE_TEXT,
        MOCK_FEATURE_TEXT,
      ]);
    });

    it('adds a price as a row of its own', async () => {
      const { length: before } = listRows(
        regionNamed(TIER_FIELDS.prices.label),
      );

      await user.click(buttonNamed(listCopy.addPrice));
      const prices = listRows(regionNamed(TIER_FIELDS.prices.label));

      expect(prices).toHaveLength(before + 1);
    });
  });
});
