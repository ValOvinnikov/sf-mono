import { Icon } from '@platform/components/shared/icon';
import { Link } from '@platform/i18n/navigation';
import { ICONS } from '@shinefold/config';

import { contentSectionLinkVariants } from './content-section-link-variants';

export type TContentSectionLinkProps = {
  href: string;
  name: string;
  description: string;
};

export const ContentSectionLink = ({
  href,
  name,
  description,
}: TContentSectionLinkProps) => {
  const {
    row,
    text,
    name: nameSlot,
    description: descriptionSlot,
    chevron,
  } = contentSectionLinkVariants();

  return (
    <Link href={href} className={row()}>
      <span className={text()}>
        <span className={nameSlot()}>{name}</span>
        <span className={descriptionSlot()}>{description}</span>
      </span>
      <Icon name={ICONS.CHEVRON_RIGHT} className={chevron()} />
    </Link>
  );
};
