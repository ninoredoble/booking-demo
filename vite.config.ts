import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { boardHtml } from './src/board.ts';

/** Puts the board, the styles and the script inside index.html: one request and the page works. Pictures only make it nicer. */
const onePage = (): Plugin[] => [
  { name: 'board', transformIndexHtml: { order: 'pre', handler: (html) => html.replace('<!--board-->', boardHtml) } },
  { name: 'one-file', apply: 'build', enforce: 'post', generateBundle(_, bundle) {
    const page = bundle['index.html']; if (page?.type !== 'asset') throw new Error('index.html is missing from the build');
    let html = String(page.source);
    for (const [file, item] of Object.entries(bundle)) {
      if (item.type === 'chunk') html = html.replace(/\s*<script type="module"[^>]*><\/script>/, '').replace('</body>', () => `<script type="module">${item.code.trim().replace(/<\/script/g, '<\\/script')}</script>\n</body>`);
      else if (file.endsWith('.css')) html = html.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${String(item.source).trim().replace(/url\((['"]?)\.\.\//g, 'url($1./')}</style>`);
      else continue;
      delete bundle[file];
    }
    page.source = html;
    const files = (readdirSync('public', { recursive: true }) as string[]).filter((f) => statSync('public/' + f).isFile()).sort(), v = createHash('sha256').update(html);
    for (const f of files) v.update(readFileSync('public/' + f));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/sw.js', 'utf8').replace('__VERSION__', v.digest('hex').slice(0, 10)) });
  } },
];

// Android 5 and 6 phones stop at Chrome 95 to 106, Windows 7 stops at 109, so the code is written for browsers back to 2020.
export default defineConfig({ base: './', plugins: [onePage()], build: { target: ['chrome87', 'safari14', 'firefox78'], modulePreload: { polyfill: false }, assetsInlineLimit: 0 } });
