import { release } from './scripts/release-artifacts.mjs';
import esbuild from 'esbuild';
import builtins from 'builtin-modules';
import fs from 'node:fs';
import { browserslistToTargets, transform } from 'lightningcss';
import browserslist from 'browserslist';

const banner = `/*
This file was generated and bundled by esbuild
To view the source, visit the plugin's GitHub repository
*/
`;

const prod = process.argv[2] === 'production';

const targets = browserslistToTargets(browserslist('>= 0.25%'));
const context = await esbuild.context({
  banner: {
    js: banner,
  },
  entryPoints: ['src/main.ts'],
  bundle: true,
  external: [
    'obsidian',
    'electron',
    '@codemirror/autocomplete',
    '@codemirror/collab',
    '@codemirror/commands',
    '@codemirror/language',
    '@codemirror/lint',
    '@codemirror/search',
    '@codemirror/state',
    '@codemirror/view',
    '@lezer/common',
    '@lezer/highlight',
    '@lezer/lr',
    ...builtins,
  ],
  format: 'cjs',
  target: 'es2018',
  logLevel: 'info',
  sourcemap: prod ? false : 'inline',
  treeShaking: true,
  outfile: 'dist/main.js',
  plugins: [release('albus-timestamp', {
    watch: ['styles.css', 'src/reusable/form-modal/component.css'],
    css() {
      const { code } = transform({
        filename: 'style.css', code: Buffer.concat([fs.readFileSync('styles.css'), fs.readFileSync('src/reusable/form-modal/component.css')]),
        minify: false, sourceMap: false, drafts: { nesting: true }, targets,
      });
      fs.writeFileSync('dist/styles.css', code);
    },
  }).plugin],
});

if (prod) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}
