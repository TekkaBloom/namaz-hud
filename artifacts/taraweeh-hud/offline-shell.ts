import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

export function offlineShell(): Plugin {
  return {
    name: 'noor-offline-shell',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [
        'index.html',
        ...Object.keys(bundle).filter((name) => name.startsWith('assets/') && !name.endsWith('.map')),
        'manifest.webmanifest',
        'favicon.svg',
        'icon-192.png',
        'icon-512.png',
        'maskable-512.png',
        'apple-touch-icon.png',
      ];
      const hash = createHash('sha256');
      for (const name of files) {
        const file = bundle[name];
        hash.update(name).update(
          file
            ? file.type === 'chunk'
              ? file.code
              : file.source
            : readFileSync(new URL('./public/' + name, import.meta.url)),
        );
      }
      const worker = readFileSync(new URL('./sw.js', import.meta.url), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const version = '${hash.update(worker).digest('hex').slice(0, 16)}';\nconst files = ${JSON.stringify(files)};\n${worker}`,
      });
    },
  };
}
