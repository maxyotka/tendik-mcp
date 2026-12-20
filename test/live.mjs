import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
const docs = read('README.md')
const manifest = JSON.parse(read('server.json'))
const pkg = JSON.parse(read('package.json'))
assert.equal(pkg.version, manifest.version)
assert.ok(docs.includes('/tar.gz/v' + pkg.version))
const requests = [
  { id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'tendik-check', version: pkg.version } } },
  { method: 'notifications/initialized' },
  { id: 2, method: 'tools/list' },
  { id: 3, method: 'prompts/list' },
  { id: 4, method: 'resources/list' },
]
const child = spawnSync(process.execPath, [fileURLToPath(new URL('../bin/tendik-mcp.js', import.meta.url))], {
  env: { ...process.env, TENDIK_API_KEY: '', TENDIK_MCP_URL: manifest.remotes[0].url },
  input: requests.map((r) => JSON.stringify({ jsonrpc: '2.0', ...r }) + '\n').join(''),
  encoding: 'utf8', timeout: 60000, maxBuffer: 4 * 1024 * 1024,
})
assert.equal(child.status, 0, child.error?.message || child.stderr)
const replies = child.stdout.trim().split(/\r?\n/).map((line) => JSON.parse(line))
assert.deepEqual(replies.map((r) => r.id), [1, 2, 3, 4])
for (const msg of replies) assert.ok(msg.result, JSON.stringify(msg.error))
assert.equal(replies[0].result.protocolVersion, '2025-03-26')
assert.equal(replies[0].result.serverInfo.version, manifest.version)
for (const [index, key, size] of [[1, 'tools', 28], [2, 'prompts', 3], [3, 'resources', 2]]) {
  const items = replies[index].result[key]
  assert.equal(items.length, size, key + ' changed, review README')
  assert.equal(new Set(items.map(item => item.uri || item.name)).size, size, key + ' contains duplicates')
  for (const item of items) {
    const name = item.uri || item.name
    assert.ok(docs.includes('`' + name + '`'), 'Missing in README: ' + name)
  }
  console.log(key, items.length)
}
