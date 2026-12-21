# Security Policy

## Reporting a Vulnerability

If you discover a security issue in the `tendik-mcp` stdio bridge or the hosted MCP endpoint (`https://tendik.ru/mcp`), please report it privately rather than opening a public GitHub issue:

- **Email:** [support@tendik.ru](mailto:support@tendik.ru) (subject: `Security: tendik-mcp`)

Please include:
- A clear description of the issue and potential impact.
- Minimal reproduction steps (redact any API keys or tokens).

We aim to acknowledge reports within 2 business days.

## Safe Usage Guidelines

- Pass `TENDIK_API_KEY` only via process environment variables or your MCP client's secret store.
- Never paste API keys into prompts, committed configuration files, screenshots, or GitHub Issues.
- Only point `TENDIK_MCP_URL` at a trusted server, because the bridge forwards `Authorization: Bearer <key>` to that URL.
