# Changelog

All notable changes to `tendik-mcp` are documented in this file.

## [1.1.1] - 2026-12-29

### Changed
- Added CLI key flag parity: `--api-key`, `--key`, `-k` (including `=` forms) and `--version` / `-v` in `bin/tendik-mcp.js`.
- Removed outdated `+ 1 AI review` mention from the free **Start** API/MCP demo pack description (`15` calls / `30` days at `https://tendik.ru/connect`).
- Added structured bilingual `CallToolResult` paywall cards for `401`/`402` responses on `tools/call` while keeping `initialize`, `ping`, and `tools/list` keyless.
- Added `smithery.yaml` and `glama.json` to published package files and added `.github/workflows/publish-npm.yml` (OIDC / `NPM_TOKEN`).

## [1.1.0] - 2026-12-12

### Changed
- Synced `README.md`, stdio bridge notes, and live contract test with the current Tendik MCP contract (`28` tools, `3` prompts, `2` resources) across 44-FZ, 223-FZ, 615-PP, GIS Torgi, state ZMO, and commercial ETPs.
- Added `mcpName` (`ru.tendik/mcp`) in `package.json` for Official MCP Registry verification.
- Updated repository documentation with Glama server listing badge, MCP Inspector link, and bilingual setup guides.

### Added
- `npm run check:live` contract verification script (`test/live.mjs`).
- Unit tests for stdio bridge JSON-RPC forwarding, `Authorization` header propagation, and large SSE response draining (`test/bridge.test.mjs`).

## [1.0.0] - 2026-11-26

### Added
- Initial release of the `tendik-mcp` Node.js stdio bridge, MIT license, `server.json`, and `glama.json` manifests.
