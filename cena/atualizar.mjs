import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const page = new URL('../index.html', import.meta.url)
const html = await readFile(page, 'utf8')
const block = /(<script>\s*\/\*The MIT License[\s\S]*?\*\/\r?\n)[\s\S]*?(\r?\n<\/script>\s*<script>\s*const stages=)/
if (!block.test(html)) throw new Error('Confira os limites do script 3D em index.html.')
const result = await build({
  entryPoints: ['finalscene.js'],
  bundle: true,
  minify: true,
  write: false
})
const updated = html.replace(block, (_, start, end) => start + result.outputFiles[0].text + end)
await writeFile(page, updated)
