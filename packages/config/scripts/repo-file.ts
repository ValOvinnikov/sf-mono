import { readFileSync, writeFileSync } from 'node:fs';

const repoUrl = (path: string): URL =>
  new URL(`../../../${path}`, import.meta.url);

export const readRepoFile = (path: string): string =>
  readFileSync(repoUrl(path), 'utf8');

export const writeRepoFile = (path: string, content: string): void =>
  writeFileSync(repoUrl(path), content);
