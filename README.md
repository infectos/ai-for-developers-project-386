# Календарь звонков


[![hexlet-check](https://github.com/infectos/ai-for-developers-project-386/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/infectos/ai-for-developers-project-386/actions)

Разработайте совместно с ИИ сервис для бронирования календаря

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Пользовательский сценарий

1. Владелец календаря создаёт тип встречи «Консультация», указывает описание и длительность 30 минут.
2. Гость без регистрации выбирает тип встречи «Консультация».
3. Гость открывает календарь со свободными слотами на ближайшие 14 календарных дней.
4. Гость выбирает подходящую дату и время, например с 10:00 до 10:30, и подтверждает запись.
5. Сервис сохраняет запись и исключает пересекающиеся интервалы из доступных слотов всех типов встреч.
6. Владелец открывает список предстоящих встреч и видит созданную запись.

## Обязательные функции и ограничения

### Владелец

- Создание типов встреч с названием, описанием и длительностью.
- Просмотр общего списка предстоящих встреч всех типов.

### Гость

- Выбор типа встречи без регистрации.
- Просмотр календаря доступных слотов.
- Бронирование свободного слота.

### Правила бронирования

- Окно записи составляет 14 календарных дней и ежедневно сдвигается.
- Длительность слота соответствует длительности выбранного типа встречи.
- Полные и частичные пересечения встреч запрещены, включая встречи разных типов.
- Следующая встреча может начинаться сразу после окончания предыдущей.
- Одновременные запросы не должны приводить к двойному бронированию.
- Начало окна записи, рабочие часы, часовой пояс и шаг доступных стартов фиксируются в спецификации.

### Ограничения приложения

- Один заранее заданный владелец календаря.
- Отсутствие авторизации и личных кабинетов.
- Отсутствие интеграций с внешними календарями.
- Допускается хранение данных в памяти процесса со сбросом записей при перезапуске.

## Стек

- Бэкенд — Go и Chi v5.
- Фронтенд — React, TypeScript в строгом режиме и Vite. Зависимости устанавливаются через npm workspaces с одним `package-lock.json`.
- Окружение разработки — Docker Compose с Watch и BuildKit. Для коротких команд можно использовать mise.

Сейчас работают стартовая страница и технический маршрут `GET /`. Настроена генерация OpenAPI 3.0, кода сервера и клиентского SDK из TypeSpec. Операция `GET /api/health` пока описана только в контракте. Реализация обработчика, подключение маршрутов Chi и валидация входящих запросов запланированы на следующий этап.

## Установка

Установите Docker с [Buildx и BuildKit](https://docs.docker.com/build/concepts/overview/) и Docker Compose с поддержкой [Watch](https://docs.docker.com/reference/compose-file/develop/) и фильтра `include`. Окружение проверено с Docker Engine 29.5.2, Buildx 0.39.1 и Compose 5.1.4. Go, Node.js и npm запускаются в контейнерах. Файл `.env` не требуется.

```bash
git clone https://github.com/infectos/ai-for-developers-project-386.git
cd ai-for-developers-project-386
docker buildx version
docker compose version
```

## Использование

Запускайте приложение из корня проекта. При первом запуске Docker скачает образы и установит зависимости.

```bash
docker compose up --build --watch
```

| Сервис | Адрес | Что должно появиться |
|---|---|---|
| Фронтенд | [localhost:5173](http://localhost:5173/) | «Календарь звонков» и «Приложение запущено.» |
| Бэкенд | [localhost:8080](http://localhost:8080/) | `Backend is running` |

Compose синхронизирует `frontend/src/` и `frontend/index.html`. Vite обновляет React-компоненты через HMR. При изменении кода Go Compose пересобирает и перезапускает бэкенд. Для остановки нажмите Ctrl+C.

### Команды Docker Compose и mise

Каждую команду можно выполнить напрямую. Если установлен [mise](https://mise.jdx.dev/tasks/), доступны сокращения из `mise.toml`.

| Действие | Docker Compose | mise |
|---|---|---|
| Запустить с автоматической перезагрузкой | `docker compose up --build --watch` | `mise run dev` |
| Запустить в фоне без Watch | `docker compose up --build -d` | `mise run up` |
| Показать состояние сервисов | `docker compose ps` | `mise run ps` |
| Следить за логами | `docker compose logs -f` | `mise run logs` |
| Перезапустить сервисы | `docker compose restart` | `mise run restart` |
| Остановить и удалить контейнеры | `docker compose down` | `mise run down` |
| Собрать все образы | `docker compose --profile tools build` | `mise run docker-build` |
| Открыть Bash с инструментами | `docker compose run --rm --build tools bash` | `mise run shell` |
| Сгенерировать API | `docker compose run --rm --build tools generate` | `mise run generate` |
| Проверить актуальность API | `docker compose run --rm --build tools generate-check` | `mise run generate-check` |

### Разовые команды

Сервис `tools` запускается по запросу. Корень репозитория подключён в `/app`, поэтому изменения файлов сохраняются на хосте. Кеши Go и npm хранятся в именованных томах.

```bash
docker compose run --rm tools go version
docker compose run --rm tools node --version
docker compose run --rm tools npm --version
docker compose run --rm tools git --version
```

Следующая команда проверяет типы и собирает фронтенд в одноразовом контейнере. После завершения команды Docker удаляет контейнер вместе с результатом сборки.

```bash
docker compose run --rm --build frontend npm run build --workspace frontend
```

## Работа с API-контрактом

Единственный источник описания HTTP API — [контракт TypeSpec](api/main.tsp). В нём задаются маршруты, операции и модели данных. Сейчас `GET /api/health` описывает ответ HTTP 200 с JSON `{"status":"ok"}`.

| Результат генерации | Как он получается |
|---|---|
| [api/openapi.yaml](api/openapi.yaml) | [TypeSpec](https://typespec.io/docs/emitters/openapi3/openapi/) компилирует контракт в OpenAPI 3.0.0. OpenAPI Generator CLI проверяет спецификацию. |
| [backend/internal/api/generated.go](backend/internal/api/generated.go) | [oapi-codegen](https://github.com/oapi-codegen/oapi-codegen) создаёт из OpenAPI модели Go, маршруты Chi, строгие интерфейсы обработчиков и встроенную спецификацию. |
| [frontend/src/api/generated/](frontend/src/api/generated/) | [OpenAPI Generator](https://openapi-generator.tech/docs/generators/typescript-fetch/) создаёт из той же спецификации TypeScript SDK на базе Fetch API. |

**Не редактируйте результаты генерации вручную.** Они хранятся в Git, поэтому после клонирования проект запускается без генерации. Весь каталог SDK заменяется при генерации. Для собственного кода используйте файлы за его пределами.

### Как изменить API

1. Измените `api/main.tsp`.
2. Запустите `mise run generate` или `docker compose run --rm --build tools generate`.
3. Проверьте изменения спецификации, Go-кода и SDK.
4. Выполните `mise run generate-check` или `docker compose run --rm --build tools generate-check`.
5. При необходимости обновите обработчики и клиентский код. Проверьте сборку обеих частей приложения.
6. Сохраните контракт и результаты генерации в одном коммите.

Обе команды используют контейнер `tools` и работают при остановленных сервисах. TypeSpec устанавливается из общего `package-lock.json` в образ, Java и генераторы также находятся в образе. При ошибке компиляции, валидации или генерации прежние файлы сохраняются. Команда `generate-check` повторяет генерацию во временном каталоге и выводит различия без изменения проекта. Она учитывает и лишние файлы SDK, даже если Git их ещё не отслеживает.

Сборка фронтенда проверяет SDK как [отдельный проект TypeScript](frontend/tsconfig.sdk.json). В шаблонах генератора есть свойства-параметры конструкторов, неиспользуемые импорты и параметры. Только для SDK отключены `erasableSyntaxOnly`, `noUnusedLocals` и `noUnusedParameters`. Режим `strict` включён и для SDK, и для приложения.

[Сценарий записи на звонок](#пользовательский-сценарий)

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
