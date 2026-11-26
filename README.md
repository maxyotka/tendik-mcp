# Tendik MCP Server

[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20stdio-5b5bd6)](https://tendik.ru/mcp)
[![Free Tier](https://img.shields.io/badge/Free%20Tier-15%20req%2Fday%20no%20key-22c55e)](https://tendik.ru/#/api)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Tendik MCP** подключает любую ИИ-оболочку к единой базе российских тендеров и госзакупок ([tendik.ru](https://tendik.ru)): **44-ФЗ, 223-ФЗ, ПП-615, коммерческие ЭТП и торги имуществом**, а также проверку заказчиков, реестр РНП и рыночные цены по ОКПД2.

Работает **без установки и регистрации** (как Context7): **15 бесплатных запросов в день** по адресу `https://tendik.ru/mcp`, **30 запросов в день** с бесплатным API-ключом и до **5 000+ запросов в день** на тарифах «Поиск» и «Про: API + MCP».

---

## Быстрый старт (работает в любой ИИ-оболочке)

Поддерживаются оба транспорта:
1. **Remote Streamable HTTP** — `https://tendik.ru/mcp` (рекомендуется, без установки).
2. **Universal stdio bridge** — `npx -y tendik-mcp` (для клиентов, которые умеют только локальный `stdio`).

### Cursor
Добавьте в `~/.cursor/mcp.json` или `.cursor/mcp.json`:
```json
{
  "mcpServers": {
    "tendik": {
      "url": "https://tendik.ru/mcp"
    }
  }
}
```
С API-ключом (для 30–5 000 req/day, контактов заказчика и ссылок ЭТП):
```json
{
  "mcpServers": {
    "tendik": {
      "url": "https://tendik.ru/mcp",
      "headers": {
        "Authorization": "Bearer tdk_ваш_ключ"
      }
    }
  }
}
```

### Claude Code
```bash
# Бесплатно без ключа (15 req/day)
claude mcp add --transport http tendik https://tendik.ru/mcp

# С вашим ключом из кабинета (https://tendik.ru/#/kabinet/api)
claude mcp add --transport http tendik https://tendik.ru/mcp \
  --header "Authorization: Bearer tdk_ваш_ключ"
```

### Claude Desktop (stdio через `npx`)
Добавьте в `claude_desktop_config.json`:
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
С ключом:
```json
{
  "mcpServers": {
    "tendik": {
      "command": "npx",
      "args": ["-y", "tendik-mcp", "--key", "tdk_ваш_ключ"]
    }
  }
}
```

### Antigravity / Windsurf / Cline / Roo Code
- **Antigravity / Windsurf (`mcp_config.json`)**:
  ```json
  {
    "mcpServers": {
      "tendik": {
        "serverUrl": "https://tendik.ru/mcp"
      }
    }
  }
  ```
- **Cline / Roo Code** (Remote HTTP или `npx -y tendik-mcp`):
  ```json
  {
    "mcpServers": {
      "tendik": {
        "url": "https://tendik.ru/mcp",
        "headers": {
          "Authorization": "Bearer tdk_ваш_ключ"
        }
      }
    }
  }
  ```

### VS Code Copilot (`.vscode/mcp.json`)
```json
{
  "servers": {
    "tendik": {
      "type": "http",
      "url": "https://tendik.ru/mcp",
      "headers": {
        "Authorization": "Bearer tdk_ваш_ключ"
      }
    }
  }
}
```

### OpenAI Codex CLI (`~/.codex/config.toml`)
```toml
[mcp_servers.tendik]
command = "npx"
args = ["-y", "tendik-mcp"]
# Для ключа добавьте: args = ["-y", "tendik-mcp", "--key", "tdk_ваш_ключ"]
```

### OpenCode (`opencode.json`)
```json
{
  "mcp": {
    "tendik": {
      "type": "remote",
      "url": "https://tendik.ru/mcp",
      "enabled": true
    }
  }
}
```

---

## Инструменты (Tools)

| Инструмент | Авторизация | Описание |
|---|---|---|
| `search_tenders` | Не обязательна | Поиск тендеров по ключевым словам, исключениям, закону (`44`, `223`, `PP615`), региону и НМЦК |
| `get_tender` | Не обязательна | Полная карточка закупки: позиции, ОКПД2, документы, сроки, обеспечение (контакты и ЭТП — по подписке) |
| `get_customer` | Не обязательна | Профиль заказчика по ИНН: контракты 44-ФЗ, жалобы ФАС и индекс платёжной дисциплины |
| `check_rnp` | Не обязательна | Проверка поставщика по ИНН в Реестре недобросовестных поставщиков (РНП) |
| `get_market_prices` | Не обязательна | Рыночные медианные цены и объёмы закупок по коду ОКПД2 |
| `list_saved_searches` | Ключ `tdk_...` | Список ваших сохранённых поисков в Tendik |
| `get_new_tenders` | Ключ `tdk_...` | Свежие закупки по сохранённому поиску |
| `list_favorites` | Ключ `tdk_...` | Избранные закупки организации |
| `add_favorite` | Ключ `tdk_...` | Добавить закупку в избранное |

---

## Лимиты и тарифы (Context7-модель)

Служебные методы (`initialize`, `notifications/initialized`, `tools/list`, `ping`) **не тратят квоту**. Лимит сбрасывается ежедневно в 00:00 МСК.

| Уровень | Запросов/день | Запросов/мин | Контакты и ЭТП | Цена |
|---|---:|---:|:---:|---|
| **Анонимный MCP** | 15 | 3 | — | 0 ₽ |
| **Free (с ключом)** | 30 | 10 | — | 0 ₽ |
| **Триал (7 дней)** | 100 | 10 | Да | 0 ₽ |
| **Поиск** | 300 | 30 | Да | 1 490 ₽/мес |
| **Про: API + MCP** | 5 000 | 120 | Да | 4 900 ₽/мес |

Получить ключ и управлять лимитами: **[tendik.ru/#/kabinet/api](https://tendik.ru/#/kabinet/api)** · Документация REST API: **[tendik.ru/#/api](https://tendik.ru/#/api)**

---

## Примеры промптов для ИИ-агента

- *«Найди свежие тендеры по 44-ФЗ на поставку серверного оборудования в Москве от 1 до 15 млн ₽»*
- *«Проверь заказчика с ИНН 7707083893 — как часто он задерживает оплату и есть ли жалобы ФАС?»*
- *«Проверь поставщика ИНН 7736207543 в РНП и посмотри рыночные медианные цены по ОКПД2 26.20»*

---

## Лицензия

MIT © [Tendik](https://tendik.ru)
