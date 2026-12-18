import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const revision = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
assert.match(revision, /^[a-f0-9]{40}$/)
const out = resolve(root, 'dist/release')
await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
await copyFile(resolve(root, 'LICENSE'), resolve(out, 'LICENSE'))
const source = resolve(root, 'skills/zhihuishu')
const website = JSON.parse(await readFile(resolve(source, 'website.json'), 'utf8'))
assert.equal(website.id, 'zhihuishu')
assert.equal(website.icon, 'assets/icon.ico')
const icon = { path: website.icon, dataUrl: 'data:image/x-icon;base64,' + (await readFile(resolve(source, website.icon))).toString('base64') }
const paths = ['SKILL.md', 'site-graph.json']
const refs = await readdir(resolve(source, 'references')).catch(error => {
  if (error.code === 'ENOENT') return []
  throw error
})
for (const ref of refs.sort()) {
  assert.match(ref, /^[a-z0-9][a-z0-9-]*\.md$/)
  paths.push('references/' + ref)
}
const files = Object.fromEntries(await Promise.all(paths.map(async path => [path, await readFile(resolve(source, path), 'utf8')])))
await writeFile(resolve(out, 'experience.json'), JSON.stringify({ revision, website, icon, files }) + '\n')
