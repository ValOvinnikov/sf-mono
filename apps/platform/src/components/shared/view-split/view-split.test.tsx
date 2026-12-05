import { faker } from '@faker-js/faker';
import { GuardedLink } from '@platform/components/shared/guarded-link';
import { useViewTabs } from '@platform/components/shared/view-tabs';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { VIEW_SPLIT_EDIT_PANE_TEST_ID } from '@platform/constants/view-tabs';
import { useRouter } from '@platform/i18n/base-navigation';
import { act, customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { holdNavigation } from '@platform/testing/held-navigation';
import { adminRoutes } from '@platform/utils/routes/routes';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';

import { ViewSplit } from './view-split';

vi.mock('@platform/i18n/base-navigation');

faker.seed(8992);

const MOCK_LINK_LABEL = faker.lorem.word();
const MOCK_CURRENT_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.PAGES,
  faker.string.uuid(),
);
const MOCK_NEXT_HREF = adminRoutes.dashboardContentDocument(
  CONTENT_SECTION.TEMPLATES,
  faker.string.uuid(),
);

const t = makeEnTranslator('viewTabs');

type TEditorProps = { gate: ComponentType };

const Editor = ({ gate: Gate }: TEditorProps) => {
  const tabs = useViewTabs();
  return (
    <>
      <Gate />
      <ViewSplit
        tabs={tabs}
        edit={
          <GuardedLink href={MOCK_NEXT_HREF}>{MOCK_LINK_LABEL}</GuardedLink>
        }
        preview={null}
      />
    </>
  );
};

describe(`<${ViewSplit.name}/>`, () => {
  let arrive: () => Promise<void>;

  beforeEach(async () => {
    window.history.pushState(null, '', MOCK_CURRENT_HREF);
    const user = userEvent.setup();
    const held = holdNavigation(vi.mocked(vi.mocked(useRouter)().push));
    arrive = held.arrive;
    customRender(Editor, { gate: held.NavigationGate })();
    const link = screen.getByRole('link', { name: MOCK_LINK_LABEL });
    await act(() => user.click(link));
  });

  afterEach(() => {
    window.history.pushState(null, '', '/');
  });

  it('marks the edit pane busy while moving to another editor', () => {
    const editPane = screen.getByTestId(VIEW_SPLIT_EDIT_PANE_TEST_ID);
    const status = screen.getByRole('status');

    expect(editPane).toHaveAttribute(ARIA_ATTRIBUTE.BUSY, String(true));
    expect(status).toHaveTextContent(t('editLoading'));
  });

  it('clears the loading state once the next editor arrives', async () => {
    await arrive();

    const editPane = screen.getByTestId(VIEW_SPLIT_EDIT_PANE_TEST_ID);
    const status = screen.getByRole('status');
    expect(editPane).not.toHaveAttribute(ARIA_ATTRIBUTE.BUSY);
    expect(status).toBeEmptyDOMElement();
  });
});
