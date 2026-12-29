#!/usr/bin/env node
/**
 * tendik-mcp — zero-dependency STDIO <-> Streamable HTTP bridge for https://tendik.ru/mcp.
 *
 * Keyless onboarding: initialize, notifications/initialized, ping and tools/list work
 * immediately without TENDIK_API_KEY. When tools/call returns 401/402 (or a JSON-RPC
 * auth/quota error), this bridge returns a structured MCP CallToolResult (isError: true)
 * with a calm RU/EN reference card explaining OAuth 2.1, API key setup, and limits.
 */
import readline from "node:readline";
import { fileURLToPath } from "node:url";

export const DEFAULT_MCP_URL = "https://tendik.ru/mcp";
export const FREE_KEY_URL = "https://tendik.ru/connect";
export const PRICING_URL = "https://tendik.ru/tarify";
export const DOCS_URL = "https://tendik.ru/api-mcp";
export const DEFAULT_PROTOCOL_VERSION = "2025-03-26";
export const PACKAGE_VERSION = "1.1.1";

const HELP_TEXT = [
  `tendik-mcp v${PACKAGE_VERSION} — STDIO <-> Streamable HTTP bridge for Tendik MCP`,
  "",
  "Usage:",
  "  npx -y tendik-mcp [options]",
  "",
  "Options:",
  "  --api-key <key>, --key <key>, -k <key>   Tendik Bearer API key (tdk_...). Overrides TENDIK_API_KEY.",
  "  --url <url>                              Remote MCP endpoint (default: https://tendik.ru/mcp).",
  "  -v, --version                            Print version and exit.",
  "  -h, --help                               Show this help message and exit.",
  "",
  "Environment variables:",
  "  TENDIK_API_KEY    Optional Bearer key for tools/call (free key: https://tendik.ru/connect)",
  "  TENDIK_MCP_URL    Override MCP endpoint URL",
].join("\n");

export function parseArgs(argv = [], env = process.env) {
  let apiKey = (env.TENDIK_API_KEY || "").trim();
  let url = (env.TENDIK_MCP_URL || DEFAULT_MCP_URL).trim();
  let help = false;
  let version = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      help = true;
    } else if (arg === "-v" || arg === "--version") {
      version = true;
    } else if ((arg === "--api-key" || arg === "--key" || arg === "-k") && i + 1 < argv.length) {
      apiKey = String(argv[i + 1]).trim();
      i += 1;
    } else if (arg.startsWith("--api-key=")) {
      apiKey = arg.slice("--api-key=".length).trim();
    } else if (arg.startsWith("--key=")) {
      apiKey = arg.slice("--key=".length).trim();
    } else if (arg.startsWith("-k=")) {
      apiKey = arg.slice("-k=".length).trim();
    } else if (arg === "--url" && i + 1 < argv.length) {
      url = String(argv[i + 1]).trim();
      i += 1;
    } else if (arg.startsWith("--url=")) {
      url = arg.slice("--url=".length).trim();
    }
  }

  return { apiKey, url: url || DEFAULT_MCP_URL, help, version };
}

export function buildPaywallText({ status = 401, toolName = "", detail = "", hasKey = false } = {}) {
  const isQuota = status === 402;
  const toolSuffixRu = toolName ? ` (инструмент: ${toolName})` : "";
  const toolSuffixEn = toolName ? ` (tool: ${toolName})` : "";
  const reasonRu = isQuota
    ? `Квота текущего тарифа исчерпана или метод требует более высокий тариф${toolSuffixRu}.`
    : hasKey
      ? `Ключ API не принят или отозван${toolSuffixRu}.`
      : `Подключение к Тендик MCP установлено. Для вызова инструментов требуется авторизация (OAuth 2.1 или ключ API)${toolSuffixRu}.`;
  const reasonEn = isQuota
    ? `Your current quota is exhausted or this tool requires a higher plan${toolSuffixEn}.`
    : hasKey
      ? `Your API key was rejected or revoked${toolSuffixEn}.`
      : `Connected to Tendik MCP. Calling tools requires authorization (OAuth 2.1 or an API key)${toolSuffixEn}.`;

  const lines = [
    `[RU] ${reasonRu}`,
    "",
    "1) Доступ «Старт» (бесплатный демо-пакет для организации):",
    `   - 15 вызовов каждые 30 дней для REST API и MCP`,
    `   - Получить ключ: ${FREE_KEY_URL}`,
    "   - Передайте ключ через TENDIK_API_KEY=tdk_..., --api-key tdk_..., --key tdk_... или -k tdk_...",
    "",
    "2) Рабочие тарифы для команд и автоматизации (карта или счёт по ИНН):",
    "   - «Про»: 3 490 ₽ / 30 дн., 8 900 ₽ / 90 дн., 29 900 ₽ / 360 дн. (500 API/день)",
    "   - «Интеграция»: 9 900 ₽ / 30 дн., 24 900 ₽ / 90 дн., 79 900 ₽ / 360 дн. (5 000 API/день)",
    `   - Описание тарифов: ${PRICING_URL}`,
    "",
    `[EN] ${reasonEn}`,
    `- Free "Start" key (15 calls / 30 days): ${FREE_KEY_URL}`,
    `- Plans & invoicing (Pro: 3 490 / 8 900 / 29 900 RUB; Integration: 9 900 / 24 900 / 79 900 RUB): ${PRICING_URL}`,
    `- Docs & remote URL (https://tendik.ru/mcp): ${DOCS_URL}`,
  ];

  if (detail) {
    lines.push("", `Server detail: ${detail}`);
  }

  return lines.join("\n");
}

export function buildPaywallResponse(id, options = {}) {
  const status = options.status ?? 401;
  return {
    jsonrpc: "2.0",
    id,
    result: {
      isError: true,
      content: [
        {
          type: "text",
          text: buildPaywallText(options),
        },
      ],
      structuredContent: {
        status,
        code: status === 402 ? "PAYMENT_REQUIRED" : "AUTH_REQUIRED",
        free_key_url: FREE_KEY_URL,
        pricing_url: PRICING_URL,
        docs_url: DOCS_URL,
      },
    },
  };
}

function isNotification(message) {
  return (
    message &&
    typeof message === "object" &&
    !Array.isArray(message) &&
    (message.id === undefined ||
      message.id === null ||
      (typeof message.method === "string" && message.method.startsWith("notifications/")))
  );
}

function extractDetail(payload, fallbackText = "") {
  if (payload && typeof payload === "object") {
    return (
      payload.hint ||
      payload.error_description ||
      payload.detail ||
      (typeof payload.error === "string" ? payload.error : payload.error?.message) ||
      ""
    );
  }
  return fallbackText.slice(0, 300).trim();
}

function parseSseMessages(rawText) {
  const messages = [];
  const blocks = rawText.split(/\r?\n\r?\n/);
  for (const block of blocks) {
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (!dataLines.length) continue;
    const joined = dataLines.join("\n").trim();
    if (!joined || joined === "[DONE]") continue;
    try {
      messages.push(JSON.parse(joined));
    } catch {
      // Ignore malformed SSE keep-alive/comment chunks
    }
  }
  return messages;
}

function rewriteAuthRpcError(rpcMsg, originalMsg, hasKey) {
  if (
    !rpcMsg ||
    typeof rpcMsg !== "object" ||
    !rpcMsg.error ||
    !originalMsg ||
    originalMsg.method !== "tools/call" ||
    originalMsg.id === undefined ||
    originalMsg.id === null
  ) {
    return rpcMsg;
  }
  const code = rpcMsg.error.code;
  const dataStatus = rpcMsg.error.data?.status;
  if (code === -32001 || dataStatus === 401 || dataStatus === 402) {
    return buildPaywallResponse(originalMsg.id, {
      status: dataStatus === 402 ? 402 : 401,
      toolName: originalMsg.params?.name || "",
      detail: rpcMsg.error.data?.detail || rpcMsg.error.message || "",
      hasKey,
    });
  }
  return rpcMsg;
}

export function createBridge({
  url = DEFAULT_MCP_URL,
  apiKey = "",
  fetchImpl = globalThis.fetch,
  writeLine = (line) => process.stdout.write(`${line}\n`),
  logError = (line) => process.stderr.write(`${line}\n`),
} = {}) {
  let sessionId = "";
  let protocolVersion = DEFAULT_PROTOCOL_VERSION;

  async function handleMessage(message) {
    if (!message || typeof message !== "object") return;
    const notification = isNotification(message);
    const isToolCall = message.method === "tools/call";
    const reqId = message.id;

    if (message.method === "initialize" && typeof message.params?.protocolVersion === "string") {
      protocolVersion = message.params.protocolVersion;
    }

    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": protocolVersion,
      "User-Agent": `tendik-mcp/${PACKAGE_VERSION}`,
    };
    if (apiKey) {
      headers.Authorization = apiKey.startsWith("Bearer ") ? apiKey : `Bearer ${apiKey}`;
    }
    if (sessionId) {
      headers["Mcp-Session-Id"] = sessionId;
    }

    let response;
    try {
      response = await fetchImpl(url, {
        method: "POST",
        headers,
        body: JSON.stringify(message),
      });
    } catch (err) {
      if (notification) return;
      logError(`[tendik-mcp] Network error: ${err?.message || err}`);
      writeLine(
        JSON.stringify({
          jsonrpc: "2.0",
          id: reqId ?? null,
          error: {
            code: -32000,
            message: `Failed to reach ${url}: ${err?.message || err}`,
          },
        }),
      );
      return;
    }

    const nextSession = response.headers?.get?.("mcp-session-id");
    if (nextSession) {
      sessionId = nextSession;
    }
    const nextProto = response.headers?.get?.("mcp-protocol-version");
    if (nextProto) {
      protocolVersion = nextProto;
    }

    if (notification || response.status === 202 || response.status === 204) {
      return;
    }

    const contentType = (response.headers?.get?.("content-type") || "").toLowerCase();
    const rawText = await response.text();

    if (isToolCall && (response.status === 401 || response.status === 402)) {
      let payload = null;
      try {
        payload = rawText ? JSON.parse(rawText) : null;
      } catch {
        payload = null;
      }
      const paywall = buildPaywallResponse(reqId, {
        status: response.status,
        toolName: message.params?.name || "",
        detail: extractDetail(payload, rawText),
        hasKey: Boolean(apiKey),
      });
      writeLine(JSON.stringify(paywall));
      return;
    }

    if (!response.ok) {
      let payload = null;
      try {
        payload = rawText ? JSON.parse(rawText) : null;
      } catch {
        payload = null;
      }
      const detail = extractDetail(payload, rawText) || `HTTP ${response.status}`;
      logError(`[tendik-mcp] HTTP ${response.status}: ${detail}`);
      writeLine(
        JSON.stringify({
          jsonrpc: "2.0",
          id: reqId ?? null,
          error: {
            code: -32000,
            message: detail,
            data: { status: response.status },
          },
        }),
      );
      return;
    }

    if (!rawText.trim()) {
      return;
    }

    if (contentType.includes("text/event-stream")) {
      for (const msg of parseSseMessages(rawText)) {
        const transformed = rewriteAuthRpcError(msg, message, Boolean(apiKey));
        writeLine(JSON.stringify(transformed));
      }
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      logError(`[tendik-mcp] Invalid JSON from ${url}: ${rawText.slice(0, 200)}`);
      writeLine(
        JSON.stringify({
          jsonrpc: "2.0",
          id: reqId ?? null,
          error: { code: -32700, message: "Invalid JSON response from Tendik MCP server" },
        }),
      );
      return;
    }

    if (Array.isArray(parsed)) {
      const transformed = parsed.map((item) => rewriteAuthRpcError(item, message, Boolean(apiKey)));
      writeLine(JSON.stringify(transformed));
      return;
    }

    const transformed = rewriteAuthRpcError(parsed, message, Boolean(apiKey));
    writeLine(JSON.stringify(transformed));
  }

  return {
    handleMessage,
    getSessionId: () => sessionId,
    getProtocolVersion: () => protocolVersion,
  };
}

export async function runCli(argv = process.argv.slice(2), env = process.env) {
  const opts = parseArgs(argv, env);
  if (opts.help) {
    process.stderr.write(`${HELP_TEXT}\n`);
    return;
  }
  if (opts.version) {
    process.stderr.write(`${PACKAGE_VERSION}\n`);
    return;
  }

  const bridge = createBridge({ url: opts.url, apiKey: opts.apiKey });
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  // Serialize line handling so Mcp-Session-Id is preserved across ordered requests.
  let queue = Promise.resolve();
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue
      .then(async () => {
        let message;
        try {
          message = JSON.parse(trimmed);
        } catch {
          process.stderr.write("[tendik-mcp] Ignoring invalid JSON on stdin\n");
          return;
        }
        await bridge.handleMessage(message);
      })
      .catch((err) => {
        process.stderr.write(`[tendik-mcp] Unhandled error: ${err?.message || err}\n`);
      });
  });

  await new Promise((resolve) => {
    rl.on("close", () => {
      queue.finally(resolve);
    });
  });
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  runCli().catch((err) => {
    process.stderr.write(`[tendik-mcp] Fatal error: ${err?.message || err}\n`);
    process.exit(1);
  });
}
