import { faker } from '@faker-js/faker';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { adminRoutes } from '@platform/utils/routes/routes';

import {
  type TDocumentCrumb,
  useDocumentCrumb,
  useSupplyDocumentCrumb,
} from './document-crumb-provider';

faker.seed(8737);

const CRUMB_TEST_ID = 'document-crumb';
const MOCK_CRUMB: TDocumentCrumb = {
  title: faker.lorem.words(3),
  listHref: adminRoutes.dashboard(),
};
const MOCK_RETYPED_TITLE = faker.lorem.words(2);

const Supplier = (crumb: TDocumentCrumb) => {
  useSupplyDocumentCrumb(crumb);

  return null;
};

const Reader = () => {
  const crumb = useDocumentCrumb();

  return (
    <span data-testid={CRUMB_TEST_ID} data-href={crumb?.listHref}>
      {crumb?.title}
    </span>
  );
};

const Harness = ({
  crumb,
  isEditing,
}: {
  crumb: TDocumentCrumb;
  isEditing: boolean;
}) => (
  <>
    {isEditing && <Supplier {...crumb} />}
    <Reader />
  </>
);

const setup = (isEditing = true, crumb = MOCK_CRUMB) =>
  renderWithIntl(<Harness crumb={crumb} isEditing={isEditing} />);

describe('DocumentCrumbProvider', () => {
  it('hands the breadcrumb the title and list address an editor supplies', () => {
    setup();

    const crumb = screen.getByTestId(CRUMB_TEST_ID);

    expect(crumb).toHaveTextContent(MOCK_CRUMB.title);
    expect(crumb).toHaveAttribute('data-href', MOCK_CRUMB.listHref);
  });

  describe('once an editor has supplied its crumb', () => {
    let rerender: ReturnType<typeof setup>['rerender'];

    beforeEach(() => {
      ({ rerender } = setup());
    });

    it('follows the title as it is retyped', () => {
      rerender(
        <Harness
          crumb={{ ...MOCK_CRUMB, title: MOCK_RETYPED_TITLE }}
          isEditing={true}
        />,
      );

      const crumb = screen.getByTestId(CRUMB_TEST_ID);
      expect(crumb).toHaveTextContent(MOCK_RETYPED_TITLE);
    });

    it('forgets the crumb once the editor closes', () => {
      rerender(<Harness crumb={MOCK_CRUMB} isEditing={false} />);

      const crumb = screen.getByTestId(CRUMB_TEST_ID);
      expect(crumb).toBeEmptyDOMElement();
    });
  });
});
