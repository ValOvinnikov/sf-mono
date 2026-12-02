import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_PUBLISH_BAR_TEST_ID,
} from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_LINK_TITLE,
  mockContentReferences,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';

import { ContentEditorView } from './content-editor-view';

const UNTITLED_LINK = messages.contentEditor.untitled.replace(
  '{type}',
  messages.contentModel.link.title,
);

const setup = customRender(ContentEditorView, {
  document: mockLinkDocument(),
  status: CONTENT_DOCUMENT_STATUS.PUBLISHED,
  context: MOCK_CONTENT_MODEL_CONTEXT,
  references: mockContentReferences(),
  siteAddress: MOCK_TENANT_DOMAIN,
  archivedAt: undefined,
});

describe(`<${ContentEditorView.name}/>`, () => {
  describe('with a titled document', () => {
    beforeEach(() => {
      setup();
    });

    it('titles the page with the document’s title', () => {
      const title = screen.getByRole('heading', {
        level: 1,
        name: MOCK_LINK_TITLE,
      });

      expect(title).toBeInTheDocument();
    });

    it('keeps a publish bar for phones', () => {
      const publishBar = screen.getByTestId(CONTENT_PUBLISH_BAR_TEST_ID);

      expect(publishBar).toBeInTheDocument();
    });
  });

  it('titles an untitled document by its type', () => {
    setup({ document: mockLinkDocument({ title: undefined }) });
    const title = screen.getByRole('heading', {
      level: 1,
      name: UNTITLED_LINK,
    });

    expect(title).toBeInTheDocument();
  });

  it.each([
    CONTENT_DOCUMENT_STATUS.DRAFT,
    CONTENT_DOCUMENT_STATUS.PUBLISHED,
    CONTENT_DOCUMENT_STATUS.CHANGED,
  ])('shows the %s status', (status) => {
    setup({ status });
    const badge = screen.getByText(messages.contentEditor.status[status]);

    expect(badge).toBeInTheDocument();
  });

  it('shows the archived notice on an archived site', () => {
    setup({ archivedAt: new Date(0) });
    const notice = screen.getByText(messages.archivedTenantNotice.title);

    expect(notice).toBeInTheDocument();
  });
});
