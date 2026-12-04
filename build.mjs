// Gera o index.html final (autocontido: HTML + CSS + JS inline) a partir de src/.
// Uso:  npm install   (uma vez)   e depois   npm run build
import { build, transform } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const js = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: ['es2019', 'safari13'],
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'none',
  logLevel: 'warning',
});

const cssSrc = ['src/styles.base.css', 'src/styles.layout.css'].map(f => readFileSync(f, 'utf8')).join('\n');
const css = await transform(cssSrc, { loader: 'css', minify: true });

const code = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/template.html', 'utf8')
  .replace('/*__CSS__*/', () => css.code.trim())
  .replace('/*__JS__*/', () => code.trim());

writeFileSync('index.html', html);
console.log(`index.html gerado: ${(html.length / 1024).toFixed(0)} KB (JS ${(code.length / 1024).toFixed(0)} KB, CSS ${(css.code.length / 1024).toFixed(0)} KB)`);
