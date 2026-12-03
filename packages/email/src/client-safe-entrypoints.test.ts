import { readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { TMaybeNull } from '@shinefold/config/types';
import { hasLength, isNull, isUndefined } from '@shinefold/utils/primitives';

const PACKAGE_ROOT = fileURLToPath(new URL('..', import.meta.url));
const SRC_ROOT = resolve(PACKAGE_ROOT, 'src');

const SOURCES = import.meta.glob<string>(['./**/*.ts', '!./**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

function sourceKey(file: string): string {
  return `./${relative(SRC_ROOT, file)}`;
}

function sourceOf(file: string): string {
  const source = SOURCES[sourceKey(file)];
  if (isUndefined(source)) {
    throw new Error(`${file} is not a source file of @shinefold/email`);
  }
  return source;
}

const FORBIDDEN_SPECIFIERS = ['server-only', 'resend'];

function readClientSafeEntrypoints(): string[] {
  const manifest = JSON.parse(
    readFileSync(resolve(PACKAGE_ROOT, 'package.json'), 'utf8'),
  ) as { exports: Record<string, string> };

  return Object.entries(manifest.exports)
    .filter(([specifier]) => specifier !== '.')
    .map(([, entryPath]) => resolve(PACKAGE_ROOT, entryPath));
}

function extractSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  const fromImport =
    /(?:^|\n)\s*(?:import|export)\b[^'"]*?from\s+['"]([^'"]+)['"]/g;
  const bareImport = /(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g;

  for (const pattern of [fromImport, bareImport]) {
    let match: TMaybeNull<RegExpExecArray>;
    while (!isNull((match = pattern.exec(source)))) {
      const specifier = match[1];
      if (!isUndefined(specifier)) {
        specifiers.push(specifier);
      }
    }
  }

  return specifiers;
}

function toModulePath(specifier: string, fromFile: string): TMaybeNull<string> {
  if (specifier.startsWith('.')) {
    return resolve(dirname(fromFile), specifier);
  }
  if (specifier.startsWith('@shinefold/email/')) {
    return resolve(
      PACKAGE_ROOT,
      'src',
      specifier.slice('@shinefold/email/'.length),
    );
  }
  return null;
}

function toFilePath(modulePath: string): string {
  if (modulePath.endsWith('.ts')) {
    return modulePath;
  }
  const asFile = `${modulePath}.ts`;
  if (sourceKey(asFile) in SOURCES) {
    return asFile;
  }
  return resolve(modulePath, 'index.ts');
}

function collectModuleGraph(entryFile: string): {
  internal: Set<string>;
  external: Set<string>;
} {
  const internal = new Set<string>();
  const external = new Set<string>();
  const queue = [entryFile];

  while (hasLength(queue)) {
    const current = queue.pop();
    if (isUndefined(current) || internal.has(current)) {
      continue;
    }
    internal.add(current);

    const source = sourceOf(current);
    for (const specifier of extractSpecifiers(source)) {
      const modulePath = toModulePath(specifier, current);
      if (isNull(modulePath)) {
        external.add(specifier);
        continue;
      }
      queue.push(toFilePath(modulePath));
    }
  }

  return { internal, external };
}

describe('every client-safe entrypoint declared in package.json', () => {
  const entrypoints = readClientSafeEntrypoints();

  it('declares at least one client-safe entrypoint to check', () => {
    expect(entrypoints.length).toBeGreaterThan(0);
  });

  it.each(entrypoints)(
    'keeps server-only, resend and the env module out of %s',
    (entryFile) => {
      const { internal, external } = collectModuleGraph(entryFile);
      const forbiddenImports = FORBIDDEN_SPECIFIERS.filter((specifier) =>
        external.has(specifier),
      );
      const importsEnvModule = [...internal].some((file) =>
        file.includes(resolve(PACKAGE_ROOT, 'src/utils/env')),
      );

      expect(forbiddenImports).toEqual([]);
      expect(importsEnvModule).toBe(false);
    },
  );
});
