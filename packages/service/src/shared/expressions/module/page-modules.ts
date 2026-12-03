const PAGE_MODULE_REFS =
  '(coalesce(template->modules, []) + coalesce(modules, []))';

export const PAGE_MODULES_EXPRESSION = `${PAGE_MODULE_REFS}[]->{_id, _type}`;

export const PAGE_MODULE_REFS_EXPRESSION = `${PAGE_MODULE_REFS}[]{_ref}`;
