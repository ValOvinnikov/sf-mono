import {
  defineAnnotation,
  defineBlockObject,
  defineDecorator,
  defineTextBlock,
  type AnnotationRender,
  type BlockObjectRender,
  type RegistrableNode,
  type SchemaDefinition,
} from '@portabletext/editor';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';
import { isOneOf } from '@shinefold/utils/primitives';

import { DECORATOR_RENDERS } from './components/decorator/portable-text-editor-decorator-renders';
import { PortableTextEditorLinkAnnotation } from './components/link-annotation/portable-text-editor-link-annotation';
import { PortableTextEditorTextBlock } from './components/text-block/portable-text-editor-text-block';

export const WEB_ADDRESS_LINK_ANNOTATION = 'link';

type TNodeRenders = {
  renderAnnotation?: AnnotationRender;
  renderBlockObject?: BlockObjectRender;
};

const renderWebAddressLink: AnnotationRender = (props) => (
  <PortableTextEditorLinkAnnotation {...props} />
);

export const toEditorNodes = (
  { decorators = [], annotations = [], blockObjects = [] }: SchemaDefinition,
  { renderAnnotation, renderBlockObject }: TNodeRenders,
): RegistrableNode[] => [
  defineTextBlock({
    type: 'block',
    render: (props) => <PortableTextEditorTextBlock {...props} />,
  }),
  ...decorators.flatMap(({ name }) =>
    isOneOf(Object.values(RICH_TEXT_DECORATOR), name)
      ? [defineDecorator({ type: name, render: DECORATOR_RENDERS[name] })]
      : [],
  ),
  ...annotations.map(({ name }) =>
    defineAnnotation({
      type: name,
      render:
        name === WEB_ADDRESS_LINK_ANNOTATION
          ? renderWebAddressLink
          : renderAnnotation,
    }),
  ),
  ...blockObjects.map(({ name }) =>
    defineBlockObject({ type: name, render: renderBlockObject }),
  ),
];
