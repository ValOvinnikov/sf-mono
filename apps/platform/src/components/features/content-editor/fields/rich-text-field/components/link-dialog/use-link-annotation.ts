'use client';

import type {
  Editor,
  EditorSelection,
  EditorSelector,
  EditorSnapshot,
  Path,
  PortableTextObject,
} from '@portabletext/editor';
import * as selectors from '@portabletext/editor/selectors';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { useState } from 'react';

const { LINK_REF, COOKIE_PREFERENCES_LINK } = PORTABLE_TEXT_BLOCK_TYPE;

export const selectActiveLinkAnnotation: EditorSelector<
  TMaybeUndefined<PortableTextObject>
> = (snapshot) =>
  selectors
    .getActiveAnnotations(snapshot)
    .find(({ _type }) => isOneOf([LINK_REF, COOKIE_PREFERENCES_LINK], _type));

export type TLinkAnnotationTarget = {
  selection: EditorSelection;
  blockPath: TMaybeUndefined<Path>;
  annotation: TMaybeUndefined<PortableTextObject>;
};

const readTarget = (snapshot: EditorSnapshot): TLinkAnnotationTarget => ({
  selection: snapshot.context.selection,
  blockPath: selectors.getFocusTextBlock(snapshot)?.path,
  annotation: selectActiveLinkAnnotation(snapshot),
});

export type TLinkDialogRequest = {
  editor: Editor;
  clickedTarget?: TLinkAnnotationTarget;
};

export const useLinkAnnotation = ({
  editor,
  clickedTarget,
}: TLinkDialogRequest) => {
  const [target] = useState(
    () => clickedTarget ?? readTarget(editor.getSnapshot()),
  );
  const { selection, blockPath, annotation } = target;

  const returnToText = () => {
    if (selection) editor.send({ type: 'select', at: selection });
    editor.send({ type: 'focus' });
  };

  const apply = (name: string, value: Record<string, unknown>) => {
    if (annotation && blockPath) {
      editor.send({
        type: 'annotation.set',
        at: [...blockPath, 'markDefs', { _key: annotation._key }],
        props: { _type: name, ...value },
      });
    } else if (selection) {
      editor.send({
        type: 'annotation.add',
        annotation: { name, value },
        at: selection,
      });
    }
    returnToText();
  };

  return {
    annotation,
    linkTo: (linkId: string) =>
      apply(LINK_REF, {
        link: reference(linkId),
        marker: undefined,
      }),
    linkToCookieSettings: () =>
      apply(COOKIE_PREFERENCES_LINK, { link: undefined }),
    removeLink: () => {
      if (annotation && selection) {
        editor.send({
          type: 'annotation.remove',
          annotation: { name: annotation._type },
          at: selection,
        });
      }
      returnToText();
    },
    returnToText,
  };
};
