import { AI_ASSIST_FIELD, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { SKIM_GENERATION_MODEL } from '@web/server/skim/generate-takeaways/generate-takeaways';
import {
  MOCK_SUGGESTION_API_KEY,
  MOCK_SUGGESTION_TEXT_FIELDS,
  mockShortText,
  mockSuggestionImage,
  mockSuggestionSource,
} from '@web/testing/server/ai-suggestion/fixtures';

import { writeFieldSuggestions } from './write-field-suggestions';

const { parseMock } = vi.hoisted(() => ({ parseMock: vi.fn() }));

vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    messages = { parse: parseMock };
  },
}));

const MOCK_SOURCE = mockSuggestionSource();
const MOCK_IMAGE = mockSuggestionImage();
const MOCK_OUTPUT = { [AI_ASSIST_FIELD.META_TITLE]: mockShortText() };

const write = (source = MOCK_SOURCE, fields = MOCK_SUGGESTION_TEXT_FIELDS) =>
  writeFieldSuggestions(
    fields,
    LOCALE_ISO_CODES.NL,
    source,
    MOCK_SUGGESTION_API_KEY,
  );

describe(writeFieldSuggestions, () => {
  beforeEach(() => {
    parseMock.mockResolvedValue({ parsed_output: MOCK_OUTPUT });
  });

  it("returns the model's parsed answer", async () => {
    await expect(write()).resolves.toEqual(MOCK_OUTPUT);
  });

  it('asks the summary model once under a deadline, with no image for text', async () => {
    await write();

    const [request, options] = parseMock.mock.calls[0] ?? [];
    expect(parseMock).toHaveBeenCalledOnce();
    expect(request.model).toBe(SKIM_GENERATION_MODEL);
    expect(request.messages[0].content).not.toContainEqual(
      expect.objectContaining({ type: 'image' }),
    );
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it('sends the image itself for alt text', async () => {
    await write(mockSuggestionSource({ image: MOCK_IMAGE }), [
      AI_ASSIST_FIELD.IMAGE_ALT,
    ]);

    const [request] = parseMock.mock.calls[0] ?? [];
    expect(request.messages[0].content).toContainEqual({
      type: 'image',
      source: { type: 'url', url: MOCK_IMAGE.url },
    });
  });

  it('throws when the model returns no parseable answer', async () => {
    parseMock.mockResolvedValue({ parsed_output: null });

    await expect(write()).rejects.toThrow();
  });
});
