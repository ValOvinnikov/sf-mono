import { AI_ASSIST_COUNT_TEST_ID } from '@platform/constants/ai-assistance';
import {
  AI_PUBLISH_BOARD_PARITY_NAME as NAME,
  AI_PUBLISH_BOARD_SETTING_ANCHOR,
} from '@platform/constants/parity';
import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity-board';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { SettingsFormProvider } from '@platform/context/settings-form-provider';
import messages from '@platform/i18n/messages/en.json';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { ARCHIVED_NOTICE_ID } from '@platform/testing/render-in-settings-form';
import { mockAiAssistance } from '@platform/testing/settings-features/fixtures';
import { AI_ASSISTANCE_MODE } from '@shinefold/config/constants';
import { page } from 'vitest/browser';

import { AiAssistanceCard } from './ai-assistance-card';

const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.AI_PUBLISH];
const BOARD_CARD_WIDTH_PX = 620;
const { title, modeLabel } = messages.featuresSettings.aiAssistance;

const modeOption = (mode: keyof typeof modeLabel) =>
  page.getByRole('radio', { name: modeLabel[mode] });

describe(`<${AiAssistanceCard.name}/> against the AiPublish board`, () => {
  it('matches the board’s AI assistance setting card', async () => {
    await renderScreen(
      <SettingsFormProvider
        isArchived={false}
        isPending={false}
        archivedNoticeId={ARCHIVED_NOTICE_ID}
      >
        <div style={{ width: BOARD_CARD_WIDTH_PX }}>
          <AiAssistanceCard
            mode={AI_ASSISTANCE_MODE.ON_REQUEST}
            onModeChange={vi.fn()}
            aiAssistance={mockAiAssistance()}
          />
        </div>
      </SettingsFormProvider>,
      PREVIEW_DEVICE.DESKTOP,
    );
    const anchor = {
      name: AI_PUBLISH_BOARD_SETTING_ANCHOR,
      locator: page.getByRole('region', { name: title }),
    };

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.MODE_AUTOMATIC,
          locator: modeOption(AI_ASSISTANCE_MODE.AUTOMATIC),
          anchor,
        },
        {
          name: NAME.MODE_ON_REQUEST,
          locator: modeOption(AI_ASSISTANCE_MODE.ON_REQUEST),
          anchor,
        },
        {
          name: NAME.MODE_OFF,
          locator: modeOption(AI_ASSISTANCE_MODE.OFF),
          anchor,
        },
        {
          name: NAME.ASSIST_COUNT,
          locator: page.getByTestId(AI_ASSIST_COUNT_TEST_ID),
          anchor,
        },
      ],
    });
  });
});
