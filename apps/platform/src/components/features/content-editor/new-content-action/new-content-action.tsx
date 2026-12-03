'use client';

import { Menu } from '@base-ui/react/menu';
import { AuthorLinkDialog } from '@platform/components/features/content-editor/author-link-dialog';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { ICON_SIZE } from '@platform/constants/icon';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import type { TAuthorPrompt } from '@platform/server/content/load-author-prompt';
import { hasAuthorField } from '@platform/utils/author-field/author-field';
import type { TContentListTarget } from '@platform/utils/content-list-query/content-list-query';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { ICONS } from '@shinefold/config';
import { isPermanentContentType } from '@shinefold/config/content-model';
import { hasArrayGotMultipleItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { useAuthorLink } from './use-author-link';

export type TNewContentActionProps = {
  target: TContentListTarget;
  authorPrompt?: TAuthorPrompt;
};

export const NewContentAction = ({
  target,
  authorPrompt,
}: TNewContentActionProps) => {
  const { tenantId, section, listPath } = target;
  const t = useTranslations('contentList');
  const tEditor = useTranslations('contentEditor');
  const { isPending, open } = useNewContentDocument(listPath);
  const newTypes = CONTENT_SECTION_EDITORS[section].types.filter(
    (type) => !isPermanentContentType(type),
  );
  const [firstType] = newTypes;
  const { positioner, popup, item } = menuSurfaceVariants();
  const label = tEditor(`sections.${section}.newAction`);

  const create = (type: string) =>
    open(
      () => createContentDocumentAction(tenantId, section, type),
      'createFailed',
    );
  const authorLink = useAuthorLink(tenantId, create);
  const start = (type: string) =>
    authorPrompt && hasAuthorField(type) ? authorLink.ask(type) : create(type);

  if (!firstType) return null;

  const content = (
    <>
      <Icon name={ICONS.PLUS} size={ICON_SIZE.XL} />
      {label}
    </>
  );

  const dialog = authorPrompt && (
    <AuthorLinkDialog
      isOpen={authorLink.isOpen}
      isPending={authorLink.isPending}
      prompt={authorPrompt}
      nameError={authorLink.nameError}
      onContinue={authorLink.link}
      onNameChange={authorLink.clearNameError}
      onSkip={authorLink.skip}
    />
  );

  const trigger = !hasArrayGotMultipleItems(newTypes) ? (
    <Button
      variant={BUTTON_VARIANT.PRIMARY}
      focusGround={FOCUS_RING_GROUND.BG}
      isPending={isPending}
      pendingLabel={t('creating')}
      onClick={() => start(firstType)}
    >
      {content}
    </Button>
  ) : (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            variant={BUTTON_VARIANT.PRIMARY}
            focusGround={FOCUS_RING_GROUND.BG}
            isPending={isPending}
            pendingLabel={t('creating')}
          />
        }
      >
        {content}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={t('newKindLabel')} className={popup()}>
            {newTypes.map((type) => (
              <Menu.Item
                key={type}
                className={item()}
                onClick={() => start(type)}
              >
                {t(`kinds.${type}`)}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );

  return (
    <>
      {trigger}
      {dialog}
    </>
  );
};
