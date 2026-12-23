import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import postcss from 'postcss'
import tailwind from '@tailwindcss/postcss'
import { photos } from '../lib/place-photos.ts'

const output = 'out/demo'
await mkdir(output, { recursive: true })
await build({
  entryPoints: ['demo/main.tsx'],
  outfile: output + '/demo.js',
  bundle: true,
  minify: true,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
})
const from = 'app/globals.css'
const css = await postcss([tailwind()]).process(await readFile(from, 'utf8'), { from })
await writeFile(output + '/demo.css', css.css)
await copyFile('demo/index.html', output + '/index.html')
for (const image of ['compass-192.png', ...Array.from(photos.values(), photo => photo + '.webp')]) {
  await copyFile('public/' + image, output + '/' + image)
}
