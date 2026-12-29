import test from "node:test";
import assert from "node:assert/strict";
import { createBridge, parseArgs, PACKAGE_VERSION, FREE_KEY_URL, PRICING_URL } from "../bin/tendik-mcp.js";

function makeResponse(body, { status = 200, headers = {} } = {}) {
  const hdrs = new Headers({
    "content-type": "application/json",
    ...headers,
  });
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: hdrs,
    async text() {
      return typeof body === "string" ? body : JSON.stringify(body);
    },
  };
}

test("parseArgs supports env and CLI overrides (--api-key, --key, -k)", () => {
  const parsed = parseArgs(["--api-key", "tdk_cli", "--url=https://example.test/mcp"], {
    TENDIK_API_KEY: "tdk_env",
    TENDIK_MCP_URL: "https://other.test/mcp",
  });
  assert.equal(parsed.apiKey, "tdk_cli");
  assert.equal(parsed.url, "https://example.test/mcp");

  assert.equal(parseArgs(["--api-key=tdk_eq"]).apiKey, "tdk_eq");
  assert.equal(parseArgs(["--key", "tdk_short"]).apiKey, "tdk_short");
  assert.equal(parseArgs(["--key=tdk_short_eq"]).apiKey, "tdk_short_eq");
  assert.equal(parseArgs(["-k", "tdk_k"]).apiKey, "tdk_k");
  assert.equal(parseArgs(["-k=tdk_k_eq"]).apiKey, "tdk_k_eq");
  assert.equal(parseArgs(["--version"]).version, true);
  assert.equal(PACKAGE_VERSION, "1.1.1");
});

test("keyless initialize, notification, ping and tools/list pass transparently", async () => {
  const sent = [];
  const stdout = [];
  const stderr = [];

  const bridge = createBridge({
    url: "https://tendik.ru/mcp",
    apiKey: "",
    fetchImpl: async (url, init) => {
      sent.push({ url, init });
      const msg = JSON.parse(init.body);
      if (msg.method === "initialize") {
        return makeResponse(
          {
            jsonrpc: "2.0",
            id: msg.id,
            result: {
              protocolVersion: "2025-03-26",
              serverInfo: { name: "tendik-mcp", version: "1.1.1" },
              capabilities: { tools: {} },
            },
          },
          { headers: { "mcp-session-id": "sess-123" } },
        );
      }
      if (msg.method === "notifications/initialized") {
        return makeResponse("", { status: 202 });
      }
      if (msg.method === "ping") {
        return makeResponse({ jsonrpc: "2.0", id: msg.id, result: {} });
      }
      if (msg.method === "tools/list") {
        return makeResponse({
          jsonrpc: "2.0",
          id: msg.id,
          result: { tools: [{ name: "search_tenders" }] },
        });
      }
      throw new Error(`Unexpected method: ${msg.method}`);
    },
    writeLine: (line) => stdout.push(JSON.parse(line)),
    logError: (line) => stderr.push(line),
  });

  await bridge.handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } });
  await bridge.handleMessage({ jsonrpc: "2.0", method: "notifications/initialized" });
  await bridge.handleMessage({ jsonrpc: "2.0", id: 2, method: "ping" });
  await bridge.handleMessage({ jsonrpc: "2.0", id: 3, method: "tools/list" });

  assert.equal(stderr.length, 0);
  // Notification produced NO stdout line.
  assert.equal(stdout.length, 3);
  assert.equal(stdout[0].result.serverInfo.name, "tendik-mcp");
  assert.deepEqual(stdout[1].result, {});
  assert.equal(stdout[2].result.tools[0].name, "search_tenders");

  // Mcp-Session-Id propagated after initialize; no Authorization header sent.
  assert.equal(bridge.getSessionId(), "sess-123");
  assert.equal(sent[0].init.headers.Authorization, undefined);
  assert.equal(sent[0].init.headers["User-Agent"], "tendik-mcp/1.1.1");
  assert.equal(sent[2].init.headers["Mcp-Session-Id"], "sess-123");
  assert.equal(sent[3].init.headers["Mcp-Session-Id"], "sess-123");
});

test("tools/call 401 and 402 are converted into bilingual CallToolResult paywall cards", async () => {
  const stdout = [];
  const bridge = createBridge({
    url: "https://tendik.ru/mcp",
    apiKey: "",
    fetchImpl: async (_url, init) => {
      const msg = JSON.parse(init.body);
      if (msg.id === 10) {
        return makeResponse(
          { error: "unauthorized", hint: "Нужен ключ Старт" },
          { status: 401 },
        );
      }
      return makeResponse(
        { error: "payment_required", detail: "Квота исчерпана" },
        { status: 402 },
      );
    },
    writeLine: (line) => stdout.push(JSON.parse(line)),
  });

  await bridge.handleMessage({
    jsonrpc: "2.0",
    id: 10,
    method: "tools/call",
    params: { name: "search_tenders", arguments: { q: "серверы" } },
  });
  await bridge.handleMessage({
    jsonrpc: "2.0",
    id: 11,
    method: "tools/call",
    params: { name: "analyze_tender_docs", arguments: { source: "eis", id: "123" } },
  });

  assert.equal(stdout.length, 2);
  for (const resp of stdout) {
    assert.equal(resp.result.isError, true);
    const text = resp.result.content[0].text;
    assert.ok(text.includes(FREE_KEY_URL));
    assert.ok(text.includes(PRICING_URL));
    assert.ok(text.includes("15"));
    assert.ok(text.includes("3 490"));
    assert.ok(text.includes("8 900"));
    assert.ok(text.includes("29 900"));
    assert.ok(text.includes("9 900"));
    assert.ok(text.includes("24 900"));
    assert.ok(text.includes("79 900"));
    assert.ok(!text.includes("1 ИИ-разбор"));
    assert.ok(!text.includes("1 AI"));
  }
  assert.equal(stdout[0].result.structuredContent.status, 401);
  assert.equal(stdout[1].result.structuredContent.status, 402);
});

test("forwards Bearer token and rewrites JSON-RPC -32001 on tools/call", async () => {
  const sent = [];
  const stdout = [];
  const bridge = createBridge({
    url: "https://tendik.ru/mcp",
    apiKey: "tdk_secret_123",
    fetchImpl: async (_url, init) => {
      sent.push(init.headers);
      return makeResponse({
        jsonrpc: "2.0",
        id: 20,
        error: { code: -32001, message: "Invalid key", data: { status: 401 } },
      });
    },
    writeLine: (line) => stdout.push(JSON.parse(line)),
  });

  await bridge.handleMessage({
    jsonrpc: "2.0",
    id: 20,
    method: "tools/call",
    params: { name: "search_tenders", arguments: {} },
  });

  assert.equal(sent[0].Authorization, "Bearer tdk_secret_123");
  assert.equal(stdout.length, 1);
  assert.equal(stdout[0].result.isError, true);
  assert.ok(stdout[0].result.content[0].text.includes(FREE_KEY_URL));
  assert.ok(stdout[0].result.content[0].text.includes("не принят"));
});
