import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import type { TPreviewDevice } from '@platform/constants/preview';
import {
  mockContentListEntry,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import { renderScreen } from '@platform/testing/parity/render-screen';

const [TOPIC_TYPE] = CONTENT_SECTION_EDITORS[CONTENT_SECTION.TOPICS].types;

export const renderTopicsListScreen = (device: TPreviewDevice) =>
  renderScreen(
    <ContentListView
      target={mockContentListTarget({ section: CONTENT_SECTION.TOPICS })}
      query={mockContentListQuery()}
      list={mockContentListPage({
        rows: [mockContentListEntry({ type: TOPIC_TYPE })],
      })}
      trash={mockContentTrashLink()}
    />,
    device,
  );
