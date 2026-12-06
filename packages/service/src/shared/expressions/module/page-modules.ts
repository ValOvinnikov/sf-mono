const MODULE_PROJECTION = '{_id, _type}';

const TEMPLATE_MODULE_REFS = 'coalesce(template->modules, [])';

export type TPageModuleRef = { _ref: string };

export const PAGE_MODULES_EXPRESSION = `${TEMPLATE_MODULE_REFS}[]->${MODULE_PROJECTION}`;

export const PAGE_MODULE_REFS_EXPRESSION = `${TEMPLATE_MODULE_REFS}[]{_ref}`;

export const TEMPLATE_HERO_EXPRESSION = `template->hero->${MODULE_PROJECTION}`;
