import { faker } from '@faker-js/faker';
import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field/rich-text-field';
import { readRichTextShape } from '@platform/components/features/content-editor/fields/rich-text-field/to-editor-schema';
import { POST_FIELD } from '@platform/constants/post-editor';
import { listReferenceCandidatesAction } from '@platform/server/content/list-reference-candidates-action';
import { listSavedLinksAction } from '@platform/server/content/list-saved-links-action';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { screen } from '@platform/testing/custom-render';
import {
  FIELD_KIND,
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import {
  findContentType,
  type TRichTextShape,
} from '@shinefold/config/content-model';
import { linkReferenceField } from '@shinefold/config/content-model/fields';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

export const MOCK_RICH_TEXT_LABEL = faker.lorem.words(2);
export const MOCK_RICH_TEXT_HINT = faker.lorem.sentence();
export const MOCK_LINKED_TEXT = faker.lorem.words(2);

export const richTextShapeOf = (
  typeName: string,
  fieldName: string,
): TRichTextShape => {
  const type = findContentType(typeName);
  const field =
    type && 'fields' in type
      ? type.fields.find(({ name }) => name === fieldName)
      : undefined;
  const valueField = field?.kind === FIELD_KIND.LOCALIZED ? field.of : field;
  const shape = valueField && readRichTextShape(valueField);

  if (!shape) throw new Error(`${typeName}.${fieldName} is not rich text`);

  return shape;
};

export const BIO_SHAPE = richTextShapeOf(PERSON_TYPE, 'bio');

export const mockRichTextFieldActions = () => {
  vi.mocked(listSavedLinksAction).mockResolvedValue({
    isLoaded: true,
    links: [],
  });
  vi.mocked(listReferenceCandidatesAction).mockResolvedValue({
    isLoaded: true,
    candidates: [],
  });
};

export const renderRichTextField = (
  overrides: Partial<ComponentProps<typeof RichTextField>> = {},
) =>
  renderInContentDocumentForm(
    <RichTextField
      formField={{ label: MOCK_RICH_TEXT_LABEL, hint: MOCK_RICH_TEXT_HINT }}
      shape={BIO_SHAPE}
      path={[POST_FIELD.CONTENT]}
      value={[]}
      onChange={vi.fn()}
      isReadOnly={false}
      {...overrides}
    />,
  );

export const mockLinkRef = (linkId = faker.string.uuid()) => ({
  _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [linkReferenceField().name]: reference(linkId),
});

export const hoverLinkedText = async (
  name?: string,
  text = MOCK_LINKED_TEXT,
) => {
  const linkedText = await screen.findByText(text);
  await userEvent.hover(linkedText);

  return screen.findByRole('dialog', name ? { name } : undefined);
};
