# Тендик MCP (tendik-mcp)

[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20stdio-5b5bd6)](https://tendik.ru/mcp)
[![Free Tier](https://img.shields.io/badge/Free%20Tier-3%20req%2Fday%20no%20key-22c55e)](https://tendik.ru/api-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**Тендик MCP** подключает ИИ-ассистентов и IDE к базе российских тендеров и госзакупок ([tendik.ru](https://tendik.ru)): **44-ФЗ, 223-ФЗ, 615-ПП, ГИС Торги и государственные ЗМО**, а также к проверке заказчиков, реестру РНП, ИИ-разбору документации и рыночным ценам по кодам ОКПД2.

Работает **без установки и регистрации**: **3 бесплатных запроса в день** по адресу `https://tendik.ru/mcp`, **30 запросов в день** в 7-дневном пробном доступе без карты и до **10 000 запросов в день** на тарифе «Про: API + MCP».

---

## Быстрый старт

Поддерживаются два транспорта:
1. **Remote Streamable HTTP** — `https://tendik.ru/mcp` (рекомендуется, без локальной установки).
2. **Universal stdio bridge** — `npx -y tendik-mcp` (для клиентов, которым нужен локальный `stdio`).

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
С API-ключом (для 30–10 000 req/day, контактов заказчика, ссылок на ЭТП и ИИ-разбора):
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
# Бесплатно без ключа (3 req/day)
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

## Инструменты (10 Tools)

| Инструмент | Авторизация | Описание |
|---|---|---|
| `search_tenders` | Не обязательна | Поиск тендеров и госзакупок (44-ФЗ, 223-ФЗ, 615-ПП, ГИС Торги, гос-ЗМО) по ключевым словам, исключениям, региону и НМЦК |
| `get_tender` | Не обязательна | Подробная карточка закупки: позиции, ОКПД2, документы, сроки, обеспечение (контакты и ЭТП — по подписке) |
| `get_customer` | Не обязательна | Профиль заказчика по ИНН: контракты 44-ФЗ, открытые закупки, жалобы ФАС и индекс платёжной дисциплины |
| `check_rnp` | Не обязательна | Проверка организации или ИП по ИНН в Реестре недобросовестных поставщиков (РНП) |
| `get_market_prices` | Не обязательна | Рыночные медианные цены и объёмы закупок по коду ОКПД2 из реестра контрактов |
| `analyze_tender_docs` | Пробный/платный ключ | ИИ-разбор документации тендера: вердикт, красные флаги и ловушки, позиции ТЗ, чек-лист заявки и вопросы заказчику |
| `list_saved_searches` | Ключ `tdk_...` | Список сохранённых поисков организации |
| `get_new_tenders` | Ключ `tdk_...` | Свежие закупки по сохранённому поиску |
| `list_favorites` | Ключ `tdk_...` | Избранные закупки организации |
| `add_favorite` | Ключ `tdk_...` | Добавить закупку в избранное организации |

---

## Лимиты и тарифы

Служебные методы (`initialize`, `notifications/initialized`, `tools/list`, `ping`) **не тратят квоту**. Лимит сбрасывается ежедневно в 00:00 МСК.

| Уровень | Запросов/день | Запросов/мин | Контакты, ЭТП и ИИ-разбор | Цена |
|---|---:|---:|:---:|---|
| **Анонимный MCP** | 3 | 10 | — | 0 ₽ |
| **Free (с ключом)** | 3 | 10 | — | 0 ₽ |
| **Пробный период (7 дней без карты)** | 30 | 10 | Да (до 3 разборов) | 0 ₽ |
| **Поиск** | 50 | 30 | Да (до 4 разборов/день, 20 за 30 дн.) | 1 490 ₽ / 30 дней |
| **Про: API + MCP** | 10 000 | 120 | Да (до 20 разборов/день, 80 за 30 дн.) | 3 490 ₽ / 30 дней |

Полная документация API и MCP: **[tendik.ru/api-mcp](https://tendik.ru/api-mcp)** | Управление ключами: **[tendik.ru/#/kabinet/api](https://tendik.ru/#/kabinet/api)**

---

## Примеры промптов для ИИ-агента

- *«Найди свежие тендеры по 44-ФЗ на поставку серверного оборудования в Москве от 1 до 15 млн ₽»*
- *«Проверь заказчика с ИНН 7707083893 — как часто он задерживает оплату и есть ли жалобы ФАС?»*
- *«Проверь поставщика ИНН 7736207543 в РНП и посмотри рыночные медианные цены по ОКПД2 26.20»*

---

## Лицензия

MIT © [Тендик](https://tendik.ru)
