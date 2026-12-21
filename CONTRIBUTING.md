# Contributing

Contributions to the `tendik-mcp` stdio bridge and documentation are welcome.

## Development Setup

Requirements: Node.js 18+.

```sh
git clone https://github.com/maxyotka/tendik-mcp.git
cd tendik-mcp
npm test
```

## Live Contract Check

Verify that `README.md`, `package.json`, and `server.json` match the live MCP server (`28` tools, `3` prompts, `2` resources) without needing an API key:

```sh
npm run check:live
```

## Pull Request Guidelines

- Keep `package.json` and `server.json` versions synchronized.
- Do not include real API keys, tokens, or personal data in commits, tests, or screenshots.
- Run `npm test` before submitting a PR.
- For hosted backend issues or API feature requests, contact [support@tendik.ru](mailto:support@tendik.ru).
