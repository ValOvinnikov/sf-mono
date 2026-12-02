import { faker } from '@faker-js/faker';
import { customRender, screen } from '@platform/testing/custom-render';
import {
  mockClientTenant,
  MOCK_SANITY_PROJECT_ID,
  MOCK_TENANT_CREATED_AT,
  MOCK_POSTGRES_CONTENT_SOURCE,
} from '@platform/testing/tenants/fixtures';

import { ContentWorkspaceCard } from './content-workspace-card';

faker.seed(5994);

const MOCK_SANITY_DATASET = faker.word.noun();
const MOCK_ENCRYPTED_TOKEN = faker.string.alphanumeric(24);

const setup = customRender(ContentWorkspaceCard, {
  tenant: mockClientTenant(),
});

describe(`<${ContentWorkspaceCard.name}/>`, () => {
  describe('for a Sanity tenant not yet provisioned', () => {
    beforeEach(() => {
      setup();
    });

    it("nests the card's title one level under the page's own h1", () => {
      const heading = screen.getByRole('heading', {
        level: 2,
        name: 'Content workspace',
      });

      expect(heading).toBeVisible();
    });

    it('shows Not set for every field of an unprovisioned tenant', () => {
      const notSetTexts = screen.getAllByText('Not set');

      expect(notSetTexts).toHaveLength(4);
    });
  });

  it('shows the project, dataset and Stored/Active badges once provisioned', () => {
    setup({
      tenant: mockClientTenant({
        sanityProjectId: MOCK_SANITY_PROJECT_ID,
        sanityDataset: MOCK_SANITY_DATASET,
        sanityReadTokenEncrypted: MOCK_ENCRYPTED_TOKEN,
        webhookCreatedAt: MOCK_TENANT_CREATED_AT,
      }),
    });

    const projectId = screen.getByText(MOCK_SANITY_PROJECT_ID);
    const dataset = screen.getByText(MOCK_SANITY_DATASET);
    const storedBadge = screen.getByText('Stored');
    const activeBadge = screen.getByText('Active');

    expect(projectId).toBeVisible();
    expect(dataset).toBeVisible();
    expect(storedBadge).toBeVisible();
    expect(activeBadge).toBeVisible();
  });

  it("names a Postgres tenant's content source and shows no Sanity rows", () => {
    setup({
      tenant: mockClientTenant(MOCK_POSTGRES_CONTENT_SOURCE),
    });

    const contentSource = screen.getByText(
      MOCK_POSTGRES_CONTENT_SOURCE.contentSource,
    );
    const contentSourceLabel = screen.getByText('Content source');
    const sanityProjectLabel = screen.queryByText('Sanity project');
    const notSetTexts = screen.queryAllByText('Not set');

    expect(contentSource).toBeVisible();
    expect(contentSourceLabel).toBeVisible();
    expect(sanityProjectLabel).not.toBeInTheDocument();
    expect(notSetTexts).toHaveLength(0);
  });
});
