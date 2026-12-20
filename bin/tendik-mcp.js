#!/usr/bin/env node
/**
 * Universal stdio-to-Streamable-HTTP bridge for Tendik MCP (https://tendik.ru/mcp).
 * Works with any MCP shell (Claude Desktop, Cursor, Windsurf, Cline, Antigravity, Codex, OpenCode).
 */
import readline from 'node:readline'

function parseArgs(argv) {
  let url = process.env.TENDIK_MCP_URL || 'https://tendik.ru/mcp'
  let key = process.env.TENDIK_API_KEY || ''

  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') {
      process.stdout.write(
        [
          'tendik-mcp — MCP bridge for https://tendik.ru/mcp',
          '',
          'Usage:',
          '  node bin/tendik-mcp.js [--url https://tendik.ru/mcp]',
          '',
          'Environment:',
          '  TENDIK_API_KEY   Bearer key required for tools/call. Guests can list tools. See https://tendik.ru/api-mcp',
          '  TENDIK_MCP_URL   Override remote MCP endpoint (default: https://tendik.ru/mcp)',
          '',
        ].join('\n'),
      )
      process.exit(0)
    }
    if ((arg === '--key' || arg === '-k') && argv[i + 1]) {
      key = argv[i + 1].trim()
      i += 1
    } else if (arg.startsWith('--key=')) {
      key = arg.slice(6).trim()
    } else if ((arg === '--url' || arg === '-u') && argv[i + 1]) {
      url = argv[i + 1].trim()
      i += 1
    } else if (arg.startsWith('--url=')) {
      url = arg.slice(6).trim()
    }
  }
  return { url, key }
}

const { url: MCP_URL, key: API_KEY } = parseArgs(process.argv)

try {
  const parsedUrl = new URL(MCP_URL)
  const isLocalHttp =
    parsedUrl.protocol === 'http:' &&
    (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1')
  if (parsedUrl.protocol !== 'https:' && !isLocalHttp) {
    process.stderr.write(
      `[tendik-mcp] Invalid MCP_URL "${MCP_URL}": only https: (or http: for localhost/127.0.0.1) is allowed\n`,
    )
    process.exit(1)
  }
} catch {
  process.stderr.write(`[tendik-mcp] Invalid MCP_URL "${MCP_URL}"\n`)
  process.exit(1)
}

function writeMessage(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`)
}

function parseSsePayloads(rawText) {
  const results = []
  const chunks = rawText.split(/\r?\n\r?\n/)
  for (const chunk of chunks) {
    const dataLines = chunk
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trimStart())
    if (!dataLines.length) continue
    const joined = dataLines.join('\n').trim()
    if (!joined || joined === '[DONE]') continue
    try {
      results.push(JSON.parse(joined))
    } catch {
      // ignore non-JSON SSE comments/heartbeats
    }
  }
  return results
}

async function forwardMessage(rawLine) {
  const trimmed = rawLine.trim()
  if (!trimmed) return

  let parsed
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    writeMessage({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error: invalid JSON on stdin' },
    })
    return
  }

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'User-Agent': 'tendik-mcp-bridge/1.1.0',
  }
  if (API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`
  }

  try {
    const res = await fetch(MCP_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(parsed),
      signal: AbortSignal.timeout(30_000),
    })

    if (res.status === 202 || res.status === 204) {
      return
    }

    const contentType = res.headers.get('content-type') || ''
    const text = await res.text()

    if (!text.trim()) {
      if (!res.ok && parsed && typeof parsed === 'object' && 'id' in parsed) {
        writeMessage({
          jsonrpc: '2.0',
          id: parsed.id ?? null,
          error: { code: -32000, message: `HTTP ${res.status} from ${MCP_URL}` },
        })
      }
      return
    }

    if (contentType.includes('text/event-stream')) {
      for (const item of parseSsePayloads(text)) {
        writeMessage(item)
      }
      return
    }

    const json = JSON.parse(text)
    if (Array.isArray(json)) {
      for (const item of json) writeMessage(item)
    } else {
      writeMessage(json)
    }
  } catch (err) {
    const reqId = parsed && typeof parsed === 'object' && 'id' in parsed ? parsed.id : null
    if (reqId !== null && reqId !== undefined) {
      writeMessage({
        jsonrpc: '2.0',
        id: reqId,
        error: {
          code: -32000,
          message: `Tendik MCP network error: ${err instanceof Error ? err.message : String(err)}`,
        },
      })
    } else {
      process.stderr.write(`[tendik-mcp] ${err instanceof Error ? err.message : String(err)}\n`)
    }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
})

let chain = Promise.resolve()
rl.on('line', (line) => {
  chain = chain.then(() => forwardMessage(line))
})

rl.on('close', () => {
  // Let Node drain stdout before exit, including large tools/list responses.
  chain.catch((err) => {
    process.stderr.write(`[tendik-mcp] ${err.message}\n`)
    process.exitCode = 1
  })
})
