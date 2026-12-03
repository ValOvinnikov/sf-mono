'use client';

import { Menu } from '@base-ui/react/menu';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { useToast } from '@platform/context/toast-provider';
import { useRouter } from '@platform/i18n/navigation';
import { linkAuthorAction } from '@platform/server/content/link-author-action';
import { settleAction } from '@platform/utils/settle-action/settle-action';
import { useNewContentFailureToast } from '@platform/utils/use-new-content-document/use-new-content-document';
import {
  ACTION_OUTCOME,
  isOutcomeInvalid,
  isOutcomeSuccess,
} from '@shinefold/config';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';

export type TPersonLinkMenuItemProps = {
  tenantId: string;
  personId: string;
  name: string;
  isLinked: boolean;
};

export const PersonLinkMenuItem = ({
  tenantId,
  personId,
  name,
  isLinked,
}: TPersonLinkMenuItemProps) => {
  const t = useTranslations('contentList');
  const toast = useToast();
  const router = useRouter();
  const showFailure = useNewContentFailureToast();
  const [, startTransition] = useTransition();

  const change = () => {
    startTransition(async () => {
      const result = await settleAction(
        linkAuthorAction(tenantId, { personId: isLinked ? null : personId }),
      );
      if (isOutcomeSuccess(result)) {
        toast.success({
          message: isLinked
            ? t('personLink.unlinked')
            : t('personLink.linked', { name }),
        });
        router.refresh();
        return;
      }
      showFailure(
        isOutcomeInvalid(result)
          ? toOutcome(ACTION_OUTCOME.SERVER_ERROR)
          : result,
        'personLink.changeFailed',
      );
    });
  };

  return (
    <Menu.Item className={menuSurfaceVariants().item()} onClick={change}>
      {isLinked ? t('personLink.notMe') : t('personLink.isMe')}
    </Menu.Item>
  );
};
