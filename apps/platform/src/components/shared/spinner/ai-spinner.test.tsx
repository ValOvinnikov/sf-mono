import { faker } from '@faker-js/faker';
import { customRender, screen } from '@platform/testing/custom-render';

import { AiSpinner } from './ai-spinner';

faker.seed(8906);

const MOCK_LABEL = faker.lorem.words(2);

const setup = customRender(AiSpinner, { label: MOCK_LABEL });

describe(`<${AiSpinner.name}/>`, () => {
  it('names the status by its label without showing it', () => {
    setup();

    const spinner = screen.getByRole('status', { name: MOCK_LABEL });
    const visibleLabel = screen.queryByText(MOCK_LABEL);

    expect(spinner).toBeVisible();
    expect(visibleLabel).not.toBeInTheDocument();
  });
});
