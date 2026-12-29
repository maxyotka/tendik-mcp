# Тендик · закупки в вашем ИИ-ассистенте

[![CI](https://github.com/maxyotka/tendik-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/maxyotka/tendik-mcp/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/tendik-mcp)](https://www.npmjs.com/package/tendik-mcp)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-ru.tendik%2Fmcp-4B3FE0)](https://registry.modelcontextprotocol.io/v0/servers?search=tendik)
[![Glama](https://glama.ai/mcp/servers/maxyotka/tendik-mcp/badges/score.svg)](https://glama.ai/mcp/servers/maxyotka/tendik-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js 18+](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)

[English README](README.en.md) · [Подключить MCP](https://tendik.ru/api-mcp) · [Выпустить ключ](https://tendik.ru/#/kabinet/api) · [Тарифы](https://tendik.ru/tarify) · [Статус](https://tendik.ru/status) · [MIT](LICENSE)

Ищите российские закупки по товарам и регионам, проверяйте заказчиков и читайте требования из документов со ссылками на источник. Тендик охватывает 44-ФЗ, 223-ФЗ, 615-ПП, ГИС Торги, малые закупки и коммерческие площадки.

*Search Russian public and commercial tenders via a hosted MCP server. This repository contains the optional Node.js stdio bridge and its tests.*

## Первый поиск за минуту

1. В клиенте с поддержкой **Streamable HTTP** добавьте сервер `tendik` с адресом `https://tendik.ru/mcp/oauth` и войдите через OAuth. Для подключения по ключу используйте `https://tendik.ru/mcp` и заголовок из таблицы ниже.
2. Убедитесь, что в списке инструментов появился `search_tenders`.
3. Задайте вопрос ассистенту.

> Найди три закупки картриджей Canon 067 через search_tenders. Выведи регион, сумму, срок подачи и ссылку. Отдели поставку от заправки. Если условий не видно, пометь их для проверки.

Без входа можно посмотреть описания инструментов и схемы параметров. Для поиска нужны авторизация и доступная квота. Ассистент может сделать несколько запросов за один ответ.

| Задача | Способ подключения |
|---|---|
| Посмотреть схемы без регистрации | `https://tendik.ru/mcp` без авторизации |
| Войти через аккаунт в клиенте с OAuth | `https://tendik.ru/mcp/oauth` → выберите OAuth и подтвердите доступ в Тендике |
| Использовать постоянный ключ | `https://tendik.ru/mcp` с заголовком `Authorization: Bearer <ключ>` из [кабинета](https://tendik.ru/#/kabinet/api) |
| Запустить локальную команду в клиенте с поддержкой stdio | [Установить мост](#stdio) |
| Интегрировать с CRM или 1С по HTTP | [REST API v1](https://tendik.ru/api-docs) · [OpenAPI](https://tendik.ru/api/v1/openapi.json) |

### Примеры настроек

<details>
<summary>JSON для клиентов с полем mcpServers и url</summary>

```json
{
  "mcpServers": {
    "tendik": { "url": "https://tendik.ru/mcp" }
  }
}
```

Для OAuth укажите адрес с окончанием `/oauth` в клиенте, который поддерживает вход через браузер. Если клиент требует поле `serverUrl` вместо `url`, используйте его [инструкцию подключения](https://tendik.ru/connect).
</details>

<details>
<summary>Codex · config.toml</summary>

```toml
[mcp_servers.tendik]
url = "https://tendik.ru/mcp"
# Для подключения по ключу задайте переменную окружения и раскомментируйте строку
# bearer_token_env_var = "TENDIK_API_KEY"
```

</details>

<details>
<summary>VS Code · .vscode/mcp.json</summary>

```json
{
  "servers": {
    "tendik": { "type": "http", "url": "https://tendik.ru/mcp" }
  }
}
```
</details>

<a id="stdio"></a>
### Локальный мост stdio

Понадобятся Node.js 18+ и доступ к Тендику. Мост передаёт JSON-RPC на удалённый сервер. Каталог закупок остаётся на сервере. Для прямого HTTP-подключения установка не требуется.

**Проверить команду** можно через npm (или из архива версии в GitHub).

```sh
npx -y tendik-mcp --help
```

**Подключить в клиенте** можно такой конфигурацией. Для Windows при необходимости укажите `npx.cmd` или запустите через `node` по инструкции ниже.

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

<details>
<summary>Из архива GitHub без npm</summary>

```sh
npx --yes --package=https://codeload.github.com/maxyotka/tendik-mcp/tar.gz/v1.1.1 tendik-mcp --help
```

</details>

<details>
<summary>Из исходников без npx</summary>

```sh
git clone --branch v1.1.1 --depth 1 https://github.com/maxyotka/tendik-mcp.git
cd tendik-mcp
node bin/tendik-mcp.js --help
npm test
npm run check:live
```

В настройках клиента укажите `node` как `command` и абсолютный путь к `bin/tendik-mcp.js` единственным аргументом. На Windows подойдёт путь вида `C:/tools/tendik-mcp/bin/tendik-mcp.js`. При ручном запуске без `--help` процесс ждёт JSON-RPC на stdin.

</details>

Для вызова инструментов через мост задайте `TENDIK_API_KEY` в окружении процесса или передайте `--api-key <key>` (`--key`, `-k`, включая форму `=`). Используйте хранилище секретов клиента. Не вставляйте ключ в промпты, общие файлы конфигурации, скриншоты и обращения в Issues. `TENDIK_MCP_URL` меняет адрес назначения запросов вместе с ключом. Задавайте только доверенный сервер. Интерактивный вход по OAuth выполняет сам HTTP-клиент.

## Что поручить ассистенту

| Задача | Инструменты |
|---|---|
| Найти закупки, посчитать выдачу и подобрать похожие | `search_tenders` · `get_tender_counts` · `get_tender` · `get_similar_tenders` |
| Уточнить классификацию и планы | `search_okpd2` · `get_dictionaries` · `search_plans` |
| Сравнить цены и проверить участников | `get_market_prices` · `get_customer` · `check_rnp` · `get_competitor` · `get_customer_contracts` |
| Получить текст или оригинал документа и проверить ТЗ | `get_tender_doc_text` · `get_tender_doc_file` · `analyze_tender_docs` |
| Проверить допуск поставщика и соответствие требованиям | `supplier_eligibility` · `get_compliance_matrix` |
| Проверить проект заявки, подготовить запрос разъяснений и импортировать чек-лист | `audit_bid_draft` · `draft_clarification` · `import_bid_checklist` |
| Собрать ежедневный обзор | `list_saved_searches` · `get_new_tenders` · `list_favorites` · `get_usage` |
| Изменить данные в кабинете | `create_saved_search` · `delete_saved_search` · `add_favorite` · `remove_favorite` |

Для изменения сохранённых поисков и избранного запрашивайте подтверждение. Перед запуском нового ИИ-разбора проверьте остаток лимита. Чтобы открыть карточку, передайте `source` и `id` из результата поиска. Для чтения документа возьмите `ref` из карточки.

### Порядок работы с проверкой заявки (что выбрать)

- `get_compliance_matrix` *(чтение)* — первый шаг: извлекает обязательные требования, строгие границы, расхождения и `revision` матрицы.
- `supplier_eligibility` *(чтение)* — проверяет *самого поставщика* по ИНН (опыт, антидемпинг, РНП; свой ИНН по умолчанию, сторонний — на «Про»/«Интеграции»). Не проверяет текст заявки.
- `audit_bid_draft` *(чтение)* — сверяет черновик значений и готовность документов с конкретной `revision` матрицы без сохранения.
- `draft_clarification` *(чтение)* — формирует текст запроса разъяснений со ссылками на пункты требований и сроком, но не отправляет его на ЭТП.
- `import_bid_checklist` *(запись)* — единственный изменяющий инструмент группы: переносит обязательные пункты в чеклист организации (требует write-scope), сохраняя уже отмеченные.

> Сравни требования к поставке по двум выбранным закупкам. Для каждой укажи срок, место, объём и точную выдержку с названием файла. Если файл недоступен, сообщи об этом. Ничего не добавляй в избранное.

Доступны готовые запросы `find_tenders`, `analyze_tender_risks`, `spy_competitor` и ресурсы `tendik://dictionaries`, `tendik://usage`. Проверяйте важные условия по оригиналу извещения и документации.

## Доступ и лимиты

| Режим | Цена, ₽ за 30 / 90 / 360 дней | Сайт и ИИ-разборы | REST API и MCP |
|---|---|---|---|
| Гость (MCP без входа) | 0 | — | Только описание MCP (`tools/list` и схемы). 0 закупок на страницу поиска. Вызовы `tools/call` недоступны |
| Старт | 0 | 1 полное открытие закупки, 1 ИИ-разбор ТЗ, 1 пробное письмо на сайте | 15 демо-запросов API/MCP каждые 30 дней ([ключ](https://tendik.ru/connect)) |
| Поиск | 1 490 / 3 490 / 11 900 | 100 закупок в день, 20 поисков с рассылкой, 30 ИИ-разборов за 30 дней | Только остаток разового пакета из 15 демо-запросов. Регулярный доступ не входит |
| Про | 3 490 / 8 900 / 29 900 | До 5 сотрудников, 300 закупок в день, 50 поисков с рассылкой, 100 ИИ-разборов за 30 дней | 500 запросов в сутки, 30 в минуту, 3 ключа. До 50 закупок на страницу, курсор до 20 страниц. Тексты ТЗ и оригиналы до 25 МБ по `ref` |
| Интеграция | 9 900 / 24 900 / 79 900 | До 10 сотрудников, 1 000 закупок в день, 100 поисков с рассылкой, 250 ИИ-разборов за 30 дней | 5 000 запросов в сутки, 90 в минуту, 10 ключей. Курсор без ограничения числа страниц, контракты заказчика, оригиналы до 25 МБ по `ref` |

**Демо-пакет** позволяет сделать до 15 запросов в минуту. Доступна только первая страница поиска, до 10 закупок, без курсора. Тексты ограничены 20 000 символов.

REST API и MCP расходуют общие квоты организации. Новым организациям «Проба» не назначается. Уже активированная «Проба» действует до конца срока.

[Условия доступа](https://tendik.ru/api-mcp) · [Подключение](https://tendik.ru/connect) · [OpenAPI](https://tendik.ru/api/v1/openapi.json)

**Если запрос не прошёл** — при `401` проверьте авторизацию, при `402` доступ метода на тарифе, при `403` разрешения, при `422` параметры из `tools/list`, при `429` остаток квоты и `Retry-After`.

## Проверка и поддержка

`npm test` запускает локальную проверку моста. `npm run check:live` без ключа проверяет версию сервера и сверяет с README имена 28 инструментов, 3 готовых запросов и адреса 2 ресурсов. [Манифест сервера](server.json) · [Discovery](https://tendik.ru/.well-known/mcp.json)

### Каталог Glama

[![maxyotka/tendik-mcp MCP server](https://glama.ai/mcp/servers/maxyotka/tendik-mcp/badges/score.svg)](https://glama.ai/mcp/servers/maxyotka/tendik-mcp)

Карточка сервера на [Glama](https://glama.ai/mcp/servers/maxyotka/tendik-mcp) (коннектор: [`ru.tendik/mcp`](https://glama.ai/mcp/connectors/ru.tendik/mcp)) позволяет просмотреть список инструментов, проверить оценку качества и протестировать сервер онлайн через [MCP Inspector](https://glama.ai/mcp/inspector).

[Сообщить о проблеме моста](https://github.com/maxyotka/tendik-mcp/issues) · [Поддержка сервиса](mailto:support@tendik.ru) · [История обновлений](https://tendik.ru/novoe)

Лицензия MIT относится к коду моста. Для доступа к сервису действуют [условия Тендика](https://tendik.ru/tarify).
