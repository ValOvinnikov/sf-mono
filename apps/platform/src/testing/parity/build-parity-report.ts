import { escapeHtml } from '@shinefold/email/html/escape-html/escape-html';
import { hasLength } from '@shinefold/utils/primitives';

import type { TParityFailure, TParityResult } from './parity-types';

export type TUncoveredBoard = {
  file: string;
  names: string[];
};

const PARITY_NAME_PATTERN = /data-parity="([^"]+)"/g;

export const listBoardParityNames = (html: string) =>
  [...html.matchAll(PARITY_NAME_PATTERN)].flatMap(([, name]) =>
    name ? [name] : [],
  );

const REPORT_STYLE = `body{font:14px/1.5 system-ui,sans-serif;margin:24px;color:#12141a;background:#f6f7f9}
section{background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:0 0 24px}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}
.pair img{width:100%;border:1px solid #e5e7eb}
table{border-collapse:collapse;margin-top:12px}
th,td{border:1px solid #e5e7eb;padding:4px 8px;text-align:left;font-family:ui-monospace,monospace}
.fail{color:#b42318}.pass{color:#16794d}`;

const renderFailureRow = ({
  element,
  property,
  board,
  screen,
}: TParityFailure) =>
  `<tr><td>${escapeHtml(element)}</td><td>${escapeHtml(property)}</td><td>${escapeHtml(String(board))}</td><td>${escapeHtml(String(screen))}</td></tr>`;

const renderFailures = (failures: TParityFailure[]) =>
  hasLength(failures)
    ? `<table><thead><tr><th>Element</th><th>Property</th><th>Board</th><th>Build</th></tr></thead><tbody>${failures.map(renderFailureRow).join('')}</tbody></table>`
    : '<p class="pass">Every element matches its board.</p>';

const renderResult = ({
  screen,
  board,
  device,
  elements,
  failures,
  boardShot,
  screenShot,
}: TParityResult) => `<section>
<h2 class="${hasLength(failures) ? 'fail' : 'pass'}">${escapeHtml(screen)}</h2>
<p>Board ${escapeHtml(board)} at ${escapeHtml(device)} · ${elements.length} elements · ${failures.length} failed</p>
<div class="pair"><figure><figcaption>Board</figcaption><img alt="Board" src="data:image/png;base64,${boardShot}"></figure>
<figure><figcaption>Build</figcaption><img alt="Build" src="data:image/png;base64,${screenShot}"></figure></div>
${renderFailures(failures)}
</section>`;

const renderUncovered = ({ file, names }: TUncoveredBoard) =>
  `<li>${escapeHtml(file)}: ${hasLength(names) ? names.map(escapeHtml).join(', ') : 'every named element is covered'}</li>`;

export const buildParityReport = (
  results: TParityResult[],
  uncovered: TUncoveredBoard[],
) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Parity report</title><style>${REPORT_STYLE}</style></head>
<body><h1>Parity report</h1>
${results.map(renderResult).join('\n')}
<section><h2>Board elements no parity test covers</h2><ul>${uncovered.map(renderUncovered).join('')}</ul></section>
</body></html>
`;
