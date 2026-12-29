# Tendik MCP — Russian Tenders & Procurement in Your AI Assistant

[![CI](https://github.com/maxyotka/tendik-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/maxyotka/tendik-mcp/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/tendik-mcp)](https://www.npmjs.com/package/tendik-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-ru.tendik%2Fmcp-4B3FE0)](https://registry.modelcontextprotocol.io/v0/servers?search=tendik)
[![Glama](https://glama.ai/mcp/servers/maxyotka/tendik-mcp/badges/score.svg)](https://glama.ai/mcp/servers/maxyotka/tendik-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)

[Русская версия](README.md) · [Docs & Setup](https://tendik.ru/api-mcp) · [Get API Key](https://tendik.ru/#/kabinet/api) · [Pricing](https://tendik.ru/tarify) · [Status](https://tendik.ru/status) · [OpenAPI](https://tendik.ru/api/v1/openapi.json)

Hosted **Streamable HTTP MCP server** for Russian public and commercial procurement (**44-FZ**, **223-FZ**, **615-PP**, GIS Torgi, regional small-procurement portals, and major commercial ETPs). This repository also provides the optional **Node.js stdio bridge** and its tests.

## Quick Start

Connect directly over Streamable HTTP (no installation required):

| Method | Endpoint |
|---|---|
| Inspect tool schemas (no auth) | `https://tendik.ru/mcp` |
| OAuth (Claude, ChatGPT, browser login) | `https://tendik.ru/mcp/oauth` |
| API key (Bearer token) | `https://tendik.ru/mcp` with `Authorization: Bearer <key>` |
| REST API v1 | `https://tendik.ru/api-docs` · `https://tendik.ru/api/v1/openapi.json` |

### Client Config Examples

**JSON (`mcpServers` with `url`)**
```json
{
  "mcpServers": {
    "tendik": { "url": "https://tendik.ru/mcp" }
  }
}
```

**Codex (`config.toml`)**
```toml
[mcp_servers.tendik]
url = "https://tendik.ru/mcp"
# bearer_token_env_var = "TENDIK_API_KEY"
```

**VS Code (`.vscode/mcp.json`)**
```json
{
  "servers": {
    "tendik": { "type": "http", "url": "https://tendik.ru/mcp" }
  }
}
```

**Optional Node.js stdio Bridge**
```json
{
  "mcpServers": {
    "tendik": {
      "command": "npx",
      "args": ["-y", "tendik-mcp"]
    }
  }
}
```

Pass `TENDIK_API_KEY` via your client's secret store or environment variables (or CLI flags `--api-key`, `--key`, `-k`, including `=` forms). Do not commit API keys or paste them into prompts or issues. Free **Start** API key (`15` calls / `30` days): [tendik.ru/connect](https://tendik.ru/connect).

## Available Tools (28), Prompts (3) & Resources (2)

- **Search & discovery:** `search_tenders`, `get_tender_counts`, `get_tender`, `get_similar_tenders`, `search_okpd2`, `get_dictionaries`, `search_plans`
- **Market & counterparty intelligence:** `get_market_prices`, `get_customer`, `check_rnp`, `get_competitor`, `get_customer_contracts`
- **Documentation & AI review:** `get_tender_doc_text`, `get_tender_doc_file`, `analyze_tender_docs`
- **Bid compliance & drafting:** `supplier_eligibility`, `get_compliance_matrix`, `audit_bid_draft`, `draft_clarification`, `import_bid_checklist`
- **Workspace & monitoring:** `list_saved_searches`, `get_new_tenders`, `list_favorites`, `get_usage`, `create_saved_search`, `delete_saved_search`, `add_favorite`, `remove_favorite`
- **Prompts:** `find_tenders`, `analyze_tender_risks`, `spy_competitor`
- **Resources:** `tendik://dictionaries`, `tendik://usage`

### Bid Compliance Workflow (When to Use Each Tool)

| Tool | Mode | Purpose | Use instead of |
|---|---|---|---|
| `get_compliance_matrix` | read-only | Extract mandatory tender requirements, strict bounds, discrepancies, and the matrix `revision`. Call **first** in this workflow. | Do not call `audit_bid_draft` before getting a `revision`. |
| `supplier_eligibility` | read-only | Check whether a supplier INN meets experience, anti-dumping, and RNP rules for the tender (own INN by default; foreign INN on Pro/Integration). | Checks the *company*, not the bid document text or checklist. |
| `audit_bid_draft` | read-only | Dry-run validate proposed bid values and document readiness against a matrix `revision`. Does not save state. | Does not persist items — use `import_bid_checklist` to save a checklist. |
| `draft_clarification` | read-only | Draft a formal clarification question citing selected requirement IDs and the submission deadline. | Generates text only; does not submit to the ETP. |
| `import_bid_checklist` | **write** | Copy mandatory requirements from a matrix `revision` into the organization checklist while keeping already-checked items. | Requires write scope; the only mutating tool in this group. |

## Glama Listing & MCP Inspector

[![maxyotka/tendik-mcp MCP server](https://glama.ai/mcp/servers/maxyotka/tendik-mcp/badges/score.svg)](https://glama.ai/mcp/servers/maxyotka/tendik-mcp)

View tool schemas, check quality metrics, or test the server online via [MCP Inspector](https://glama.ai/mcp/inspector) on the [Glama server page](https://glama.ai/mcp/servers/maxyotka/tendik-mcp) (remote connector: [`ru.tendik/mcp`](https://glama.ai/mcp/connectors/ru.tendik/mcp)).

## Verification & Links

```sh
npm test
npm run check:live
```

- **Registry manifest:** [`server.json`](server.json) · [Discovery JSON](https://tendik.ru/.well-known/mcp.json)
- **Security:** [`SECURITY.md`](SECURITY.md) · **Contributing:** [`CONTRIBUTING.md`](CONTRIBUTING.md) · **Changelog:** [`CHANGELOG.md`](CHANGELOG.md)
- **Support:** [support@tendik.ru](mailto:support@tendik.ru) · [Issues](https://github.com/maxyotka/tendik-mcp/issues)
- **License:** [MIT](LICENSE) (applies to the bridge code; service usage follows [tendik.ru/tarify](https://tendik.ru/tarify)).
