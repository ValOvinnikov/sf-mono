import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { Link } from '@platform/i18n/navigation';
import { ICONS } from '@shinefold/config';

import { contentSectionLinkVariants } from './content-section-link-variants';

export type TContentSectionLinkProps = {
  href: string;
  icon: TRegisteredIconName;
  name: string;
  description: string;
};

export const ContentSectionLink = ({
  href,
  icon,
  name,
  description,
}: TContentSectionLinkProps) => {
  const {
    row,
    icon: iconSlot,
    text,
    name: nameSlot,
    description: descriptionSlot,
    chevron,
  } = contentSectionLinkVariants();

  return (
    <Link href={href} className={row()}>
      <span className={iconSlot()}>
        <Icon name={icon} />
      </span>
      <span className={text()}>
        <span className={nameSlot()}>{name}</span>
        <span className={descriptionSlot()}>{description}</span>
      </span>
      <Icon name={ICONS.CHEVRON_RIGHT} className={chevron()} />
    </Link>
  );
};
