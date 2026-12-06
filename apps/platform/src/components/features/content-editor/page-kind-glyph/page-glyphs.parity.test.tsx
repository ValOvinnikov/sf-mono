import { ReferenceCandidateOption } from '@platform/components/features/content-editor/fields/reference-candidate-option';
import { ListRow } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row';
import { ModuleTypeGlyph } from '@platform/components/features/content-editor/module-type-glyph/module-type-glyph';
import { PageTreeView } from '@platform/components/features/content-editor/page-tree-view/page-tree-view';
import { LiveRegionProvider } from '@platform/components/shared/live-region';
import { SortableRows } from '@platform/components/shared/sortable-rows';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  CONTENT_GLYPH_SIZE,
  CONTENT_GLYPH_TEST_ID,
} from '@platform/constants/content-glyph';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import {
  PAGE_GLYPHS_BOARD_PARITY_NAME as NAME,
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity';
import { PARITY_POSITION_PROPERTIES } from '@platform/constants/parity-properties';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  mockPageTreeInitial,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import type { IWithChildren } from '@shinefold/config/react';
import { page } from 'vitest/browser';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.PAGE_GLYPHS];
const DEVICE = PREVIEW_DEVICE.DESKTOP;
const MOCK_SECTION_KEY = 'latest-posts';
const MOCK_SECTION_TITLE = 'Latest posts';
const MOCK_SECTION_KIND = 'Posts';
const MOCK_REMOVE_LABEL = 'Remove';
const MOCK_HOME_TREE = {
  site: [mockPageTreeRow({ type: 'page_home' })],
  added: [],
  legal: [],
};

type TSpecimenProps = IWithChildren & { name: string };

const Specimen = ({ name, children }: TSpecimenProps) => (
  <div role={ARIA_ROLE.GROUP} aria-label={name}>
    {children}
  </div>
);

const glyphIn = (name: string) =>
  page.getByRole('group', { name }).getByTestId(CONTENT_GLYPH_TEST_ID);

describe('Page and module icons against the PageGlyphs board', () => {
  it('matches the board’s icon in a page row, a section row and a page option', async () => {
    await renderScreen(
      <>
        <Specimen name={NAME.PAGE_ICON}>
          <PageTreeView
            target={mockPageTreeViewTarget()}
            tree={MOCK_HOME_TREE}
            initial={mockPageTreeInitial({ group: PAGE_TREE_GROUP.SITE })}
            translationLanguage={undefined}
            trash={mockContentTrashLink()}
          />
        </Specimen>
        <Specimen name={NAME.SECTION_ROW_ICON}>
          <LiveRegionProvider>
            <SortableRows
              ids={[MOCK_SECTION_KEY]}
              titleOf={() => MOCK_SECTION_TITLE}
              onMove={vi.fn()}
              renderOverlay={() => null}
            >
              <ul>
                <ListRow
                  member={{
                    key: MOCK_SECTION_KEY,
                    title: MOCK_SECTION_TITLE,
                    detail: MOCK_SECTION_KIND,
                    badge: undefined,
                    problem: undefined,
                    glyph: (
                      <ModuleTypeGlyph
                        type="module_postLatest"
                        size={CONTENT_GLYPH_SIZE.ROW}
                      />
                    ),
                  }}
                  position={{ index: 0, total: 1 }}
                  disclosure={{ isOpen: false, onOpenChange: vi.fn() }}
                  remove={{ label: MOCK_REMOVE_LABEL, onRemove: vi.fn() }}
                  mode={{ isReadOnly: false }}
                >
                  {null}
                </ListRow>
              </ul>
            </SortableRows>
          </LiveRegionProvider>
        </Specimen>
        <Specimen name={NAME.PAGE_OPTION_ICON}>
          <ReferenceCandidateOption
            candidate={mockReferenceCandidate({ type: 'page_home' })}
          />
        </Specimen>
      </>,
      DEVICE,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: DEVICE,
      elements: Object.values(NAME).map((name) => ({
        name,
        locator: glyphIn(name),
        skipped: PARITY_POSITION_PROPERTIES,
      })),
    });
  });
});
