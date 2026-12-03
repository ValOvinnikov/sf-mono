import type { TLocaleIsoCode } from '@shinefold/config/constants';

import DE from './starter-copy.de.json' with { type: 'json' };
import STARTER_COPY from './starter-copy.en.json' with { type: 'json' };
import ES from './starter-copy.es.json' with { type: 'json' };
import FR from './starter-copy.fr.json' with { type: 'json' };
import NL from './starter-copy.nl.json' with { type: 'json' };

export type TStarterCopy = typeof STARTER_COPY;

export const STARTER_COPY_BY_LOCALE = {
  EN: STARTER_COPY,
  NL,
  FR,
  DE,
  ES,
} satisfies Record<TLocaleIsoCode, TStarterCopy>;
