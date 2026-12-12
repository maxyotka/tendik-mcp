import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import http from 'node:http'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BIN_PATH = path.resolve(__dirname, '../bin/tendik-mcp.js')

test('stdio bridge forwards JSON-RPC requests, Authorization header, and notifications', async () => {
  const seenAuth = []
  const server = http.createServer((req, res) => {
    seenAuth.push(req.headers.authorization || '')
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
    })
    req.on('end', () => {
      const msg = JSON.parse(body)
      if (msg.method === 'notifications/initialized') {
        res.writeHead(202)
        res.end()
        return
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          jsonrpc: '2.0',
          id: msg.id,
          result: { echoedMethod: msg.method, ok: true },
        }),
      )
    })
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const url = `http://127.0.0.1:${port}/mcp`

  try {
    const child = spawn(process.execPath, [BIN_PATH, '--url', url, '--key', 'tdk_test_123'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    })

    let stdout = ''
    child.stdout.setEncoding('utf8')
    child.stdout.on('data', (chunk) => { stdout += chunk })

    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })}\n`)
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`)
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' })}\n`)
    child.stdin.end()

    const exitCode = await new Promise((resolve) => child.on('close', resolve))
    assert.equal(exitCode, 0)
    const outLines = stdout.trim().split(/\r?\n/).map((line) => JSON.parse(line))
    assert.equal(outLines.length, 2)
    assert.deepEqual(outLines[0], {
      jsonrpc: '2.0',
      id: 1,
      result: { echoedMethod: 'initialize', ok: true },
    })
    assert.deepEqual(outLines[1], {
      jsonrpc: '2.0',
      id: 2,
      result: { echoedMethod: 'tools/list', ok: true },
    })
    assert.deepEqual(seenAuth, ['Bearer tdk_test_123', 'Bearer tdk_test_123', 'Bearer tdk_test_123'])
  } finally {
    server.close()
  }
})


test('guest bridge drains a large SSE response after stdin closes', async () => {
  const msg = { jsonrpc: '2.0', id: 1, result: { text: 'Закупка'.repeat(20000) } }
  let auth
  const server = http.createServer((req, res) => {
    auth = req.headers.authorization
    req.resume()
    res.writeHead(200, { 'Content-Type': 'text/event-stream' })
    res.end(': heartbeat\r\n\r\ndata: ' + JSON.stringify(msg) + '\r\n\r\n')
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  try {
    const child = spawn(process.execPath, [BIN_PATH, '--url', 'http://127.0.0.1:' + server.address().port], {
      env: { ...process.env, TENDIK_API_KEY: '' },
    })
    let output = ''
    child.stdout.setEncoding('utf8').on('data', (chunk) => { output += chunk })
    child.stdin.end('{"jsonrpc":"2.0","id":1,"method":"tools/list"}\n')
    assert.equal(await new Promise((resolve) => child.on('close', resolve)), 0)
    assert.equal(auth, undefined)
    assert.deepEqual(JSON.parse(output), msg)
  } finally {
    server.close()
  }
})
