# Тендик · закупки в вашем ИИ-ассистенте

[Подключить MCP](https://tendik.ru/api-mcp) · [Выпустить ключ](https://tendik.ru/#/kabinet/api) · [Тарифы](https://tendik.ru/tarify) · [Статус](https://tendik.ru/status) · [MIT](LICENSE)

Ищите российские закупки по товарам и регионам, проверяйте заказчиков и читайте требования из документов со ссылками на источник. Тендик охватывает 44-ФЗ, 223-ФЗ, 615-ПП, ГИС Торги, малые закупки и коммерческие площадки.

*Search Russian public and commercial tenders via a hosted MCP server. This repository contains the optional Node.js stdio bridge and its tests.*

## Первый поиск за минуту

1. В клиенте с поддержкой **Streamable HTTP** добавьте сервер `tendik` с адресом **`https://tendik.ru/mcp`**. Для гостевого поиска оставьте авторизацию пустой.
2. Убедитесь, что в списке инструментов появился `search_tenders`.
3. Задайте вопрос ассистенту.

> Найди три закупки картриджей Canon 067 через search_tenders. Выведи регион, сумму, срок подачи и ссылку. Отдели поставку от заправки. Если условий не видно, пометь их для проверки.

Гостю доступны 5 запросов и 3 превью карточек в сутки. Ассистент может сделать несколько запросов за один ответ. Чтобы экономить лимит, просите открыть только одну выбранную карточку.

| Задача | Способ подключения |
|---|---|
| Посмотреть выдачу без регистрации | `https://tendik.ru/mcp` без заголовков |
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

Для OAuth укажите адрес с окончанием `/oauth` в клиенте, который поддерживает вход через браузер. Если клиент требует поле `serverUrl` вместо `url`, используйте его [инструкцию подключения](https://tendik.ru/#/api).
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

**Проверить команду** можно через архив версии в GitHub.

```sh
npx --yes --package=https://codeload.github.com/maxyotka/tendik-mcp/tar.gz/v1.1.0 tendik-mcp --help
```

**Подключить в клиенте** можно такой конфигурацией. Для Windows при необходимости укажите `npx.cmd` или запустите через `node` по инструкции ниже.

```json
{
  "mcpServers": {
    "tendik": {
      "command": "npx",
      "args": ["--yes", "--package=https://codeload.github.com/maxyotka/tendik-mcp/tar.gz/v1.1.0", "tendik-mcp"]
    }
  }
}
```

<details>
<summary>Из исходников без npx</summary>

```sh
git clone --branch v1.1.0 --depth 1 https://github.com/maxyotka/tendik-mcp.git
cd tendik-mcp
node bin/tendik-mcp.js --help
npm test
npm run check:live
```

В настройках клиента укажите `node` как `command` и абсолютный путь к `bin/tendik-mcp.js` единственным аргументом. На Windows подойдёт путь вида `C:/tools/tendik-mcp/bin/tendik-mcp.js`. При ручном запуске без `--help` процесс ждёт JSON-RPC на stdin.

</details>

Мост читает `TENDIK_API_KEY` из окружения процесса. Используйте хранилище секретов клиента. Не вставляйте ключ в промпты, общие файлы конфигурации, скриншоты и обращения в Issues. `TENDIK_MCP_URL` меняет адрес назначения запросов вместе с ключом. Задавайте только доверенный сервер. Интерактивный вход по OAuth выполняет сам HTTP-клиент.

## Что поручить ассистенту

| Задача | Инструменты |
|---|---|
| Найти закупки, посчитать выдачу и подобрать похожие | `search_tenders` · `get_tender_counts` · `get_tender` · `get_similar_tenders` |
| Уточнить классификацию и планы | `search_okpd2` · `get_dictionaries` · `search_plans` |
| Сравнить цены и проверить участников | `get_market_prices` · `get_customer` · `check_rnp` · `get_competitor` · `get_customer_contracts` |
| Проверить ТЗ | `get_tender_doc_text` · `analyze_tender_docs` |
| Собрать ежедневный обзор | `list_saved_searches` · `get_new_tenders` · `list_favorites` · `get_usage` |
| Изменить данные в кабинете | `create_saved_search` · `delete_saved_search` · `add_favorite` · `remove_favorite` |

Для изменения сохранённых поисков и избранного запрашивайте подтверждение. Перед запуском нового ИИ-разбора проверьте остаток лимита. Чтобы открыть карточку, передайте `source` и `id` из результата поиска. Для чтения документа возьмите `ref` из карточки.

> Сравни требования к поставке по двум выбранным закупкам. Для каждой укажи срок, место, объём и точную выдержку с названием файла. Если файл недоступен, сообщи об этом. Ничего не добавляй в избранное.

Доступны готовые запросы `find_tenders`, `analyze_tender_risks`, `spy_competitor` и ресурсы `tendik://dictionaries`, `tendik://usage`. Проверяйте важные условия по оригиналу извещения и документации.

## Доступ и лимиты

| Режим | ₽ за 30 дней | Запросы / карточки в сутки | Возможности |
|---|---:|---:|---|
| Гость | 0 | 5 / 3 | Поиск и превью через MCP |
| Бесплатный | 0 | 0 / 0 | Веб-каталог, без ключа |
| Проба на 3 дня | 0 | 20 / 10 | MCP с OAuth, без постоянного ключа |
| Поиск | 1 490 | 80 / 25 | REST и MCP, ключ и карточки |
| Про | 3 490 | 500 / 120 | Тексты документов, до 30 в сутки и 300 за 30 дней |
| Интеграция | 9 900 | 6 000 / 1 000 | Оригиналы до 25 МБ и контракты, до 200 документов в сутки и 2 000 за 30 дней |

REST и MCP расходуют общие лимиты организации. Действуют дополнительные ограничения за 30 дней и в минуту. [Условия для каждого метода и архивного тарифа](https://tendik.ru/api-mcp) · [Справка в Markdown](https://tendik.ru/api-mcp.md)

**Если запрос не прошёл** — при `401` проверьте авторизацию, при `402` доступ метода на тарифе, при `403` разрешения, при `422` параметры из `tools/list`, при `429` остаток квоты и `Retry-After`.

## Проверка и поддержка

`npm test` запускает локальную проверку моста. `npm run check:live` без ключа проверяет подключение, список инструментов, запросы и ресурсы по публичному серверу. [Манифест сервера](server.json) · [Discovery](https://tendik.ru/.well-known/mcp.json)

[Сообщить о проблеме моста](https://github.com/maxyotka/tendik-mcp/issues) · [Поддержка сервиса](mailto:support@tendik.ru) · [История обновлений](https://tendik.ru/novoe)

Лицензия MIT относится к коду моста. Для доступа к сервису действуют [условия Тендика](https://tendik.ru/tarify).
