import 'server-only';

import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  SANITY_EXPORT_ASSET_KIND,
  SANITY_EXPORT_FILE,
} from '@platform/constants/content-export';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import { indexBy, values } from 'remeda';
import { type ReadEntry, x as extractTar } from 'tar';

import { toExportAssetFolder, toExportAssetId } from './export-asset-id';

export type TExportAssetFile = {
  id: string;
  originalFilename: string;
  read: () => Promise<Buffer>;
};

export type TOpenContentExport = {
  entries: unknown[];
  assetFiles: TExportAssetFile[];
  close: () => Promise<void>;
};

const TEMP_DIRECTORY_PREFIX = 'content-export-';
const EXTRACTED_ENTRY_TYPES = new Set(['File', 'OldFile', 'Directory']);

// Links are never extracted, so nothing read afterwards can resolve outside the temporary directory.
const isPlainEntry = (_path: string, entry: ReadEntry | object): boolean =>
  'type' in entry && EXTRACTED_ENTRY_TYPES.has(String(entry.type));

const readDirectory = async (directory: string): Promise<string[]> =>
  readdir(directory).catch(() => []);

const readAssetMap = async (
  root: string,
): Promise<Readonly<Record<string, unknown>>> => {
  const text = await readFile(
    path.join(root, SANITY_EXPORT_FILE.ASSET_MAP),
    'utf8',
  ).catch(() => '{}');
  const parsed: unknown = JSON.parse(text);
  return isPlainObject(parsed) ? parsed : {};
};

const originalFilenameIn = (meta: unknown): TMaybeUndefined<string> => {
  const name = isPlainObject(meta) ? meta['originalFilename'] : undefined;
  return isString(name) ? name : undefined;
};

const hasExportId = (entry: unknown): entry is { _id: string } =>
  isPlainObject(entry) && isString(entry['_id']);

const listAssetFiles = async (
  root: string,
  entries: readonly unknown[],
): Promise<TExportAssetFile[]> => {
  const assetMap = await readAssetMap(root);
  const entriesById = indexBy(entries.filter(hasExportId), ({ _id }) => _id);
  const kinds = await Promise.all(
    values(SANITY_EXPORT_ASSET_KIND).map(async (kind) => {
      const folder = toExportAssetFolder(kind);
      const filenames = await readDirectory(path.join(root, folder));
      return filenames.map((filename) => {
        const id = toExportAssetId(kind, filename);
        return {
          id,
          originalFilename:
            originalFilenameIn(assetMap[`${folder}/${filename}`]) ??
            originalFilenameIn(assetMap[id]) ??
            originalFilenameIn(entriesById[id]) ??
            filename,
          read: () => readFile(path.join(root, folder, filename)),
        };
      });
    }),
  );
  return kinds.flat();
};

const findExportRoot = async (directory: string): Promise<string> => {
  const files = await readdir(directory, { recursive: true });
  const dataFile = files.find(
    (file) => path.basename(file) === SANITY_EXPORT_FILE.DATA,
  );
  if (!dataFile)
    throw new Error(`openContentExport: no ${SANITY_EXPORT_FILE.DATA}.`);
  return path.join(directory, path.dirname(dataFile));
};

const parseEntries = (text: string): unknown[] =>
  text
    .split('\n')
    .filter((line) => line.trim())
    .map((line): unknown => JSON.parse(line));

export const openContentExport = async (
  file: string,
): Promise<TOpenContentExport> => {
  const directory = await mkdtemp(path.join(tmpdir(), TEMP_DIRECTORY_PREFIX));
  const close = () => rm(directory, { recursive: true, force: true });

  try {
    await extractTar({
      file,
      cwd: directory,
      strict: true,
      filter: isPlainEntry,
    });
    const root = await findExportRoot(directory);
    const entries = parseEntries(
      await readFile(path.join(root, SANITY_EXPORT_FILE.DATA), 'utf8'),
    );
    return { entries, assetFiles: await listAssetFiles(root, entries), close };
  } catch (error) {
    await close();
    throw error;
  }
};
