import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_PAGE_TREE_PATH,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';

import { GuideCard } from './guide-card';

vi.mock('@platform/i18n/navigation');

const t = makeEnTranslator('guide');
const MOCK_GUIDE = mockPageTreeRow({
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
});
const MOCK_GUIDE_HREF = guideHref(MOCK_PAGE_TREE_PATH, MOCK_GUIDE.id);

const setup = customRender(GuideCard, {
  guide: MOCK_GUIDE,
  isTop: false,
  href: MOCK_GUIDE_HREF,
});

describe(`<${GuideCard.name}/>`, () => {
  it('says the page is part of the guide and leads back to it', () => {
    setup();

    const note = screen.getByText(
      t('partOf', { title: MOCK_GUIDE_PAGE_TITLE }),
    );
    const open = screen.getByRole('link', { name: t('openGuide') });

    expect(note).toBeVisible();
    expect(open).toHaveAttribute('href', MOCK_GUIDE_HREF);
  });

  it('says the guide’s top page is its top', () => {
    setup({ isTop: true });

    const note = screen.getByText(t('topOf', { title: MOCK_GUIDE_PAGE_TITLE }));

    expect(note).toBeVisible();
  });
});
