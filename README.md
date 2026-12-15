# Календарь звонков

[![hexlet-check](https://github.com/infectos/ai-for-developers-project-386/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/infectos/ai-for-developers-project-386/actions)

В [учебном проекте Хекслета](https://ru.hexlet.io/programs/ai-for-developers) гость без регистрации выбирает тип встречи на главной и переходит на страницу записи. Пока во фронтенде задан один пример — «Консультация» на 30 минут. Страница записи показывает выбранный тип встречи. Создание типов встреч, выбор времени и бронирование ещё не реализованы.

[Словарь проекта](GLOSSARY.md) · [Принятые решения](docs/adr/)

[Быстрый запуск](#быстрый-запуск) · [Полная проверка](#проверки-качества-и-сборка) · [Требования задания](#требования-учебного-проекта) · [Сценарий записи](#пользовательский-сценарий) · [Демонстрация бронирования](https://files.hexlet.app/a/2ipc5m)

## Быстрый запуск

Установите Docker с [Buildx и BuildKit](https://docs.docker.com/build/concepts/overview/) и Docker Compose с поддержкой [Watch](https://docs.docker.com/reference/compose-file/develop/) и фильтра `include`. Перед первым запуском проверьте доступ к реестрам образов и пакетов. Порты 5173 и 8080 должны быть свободны. Go, Node.js и npm работают в контейнерах. Создавать `.env`, устанавливать Git-хуки и генерировать API заранее не нужно.

Склонируйте репозиторий и выполняйте команды из его корня. При первом запуске Docker скачает образы и установит зависимости.

```bash
git clone https://github.com/infectos/ai-for-developers-project-386.git
cd ai-for-developers-project-386
docker buildx version
docker compose version
docker compose up --build --watch
```

Дождитесь сообщения Vite `ready` и откройте [localhost:5173](http://localhost:5173/). В карточке «Консультация» нажмите **«Записаться»**. Откроется [страница записи](http://localhost:5173/book/consultation) с названием встречи, длительностью и сообщением «Выбор времени пока недоступен». Ссылка «К выбору типа встречи» вернёт вас на главную.

В режиме Watch Compose синхронизирует `frontend/src/` и `frontend/index.html`, а Vite обновляет React-компоненты через HMR. При изменениях в `backend/` Compose пересобирает и перезапускает бэкенд. Чтобы остановить Watch и сервисы, нажмите Ctrl+C.

Для запуска в фоне без Watch используйте `docker compose up --build -d`. Проверьте состояние сервисов командой `docker compose ps`. Чтобы остановить и удалить контейнеры, выполните `docker compose down`.

### Как проверить связь с API

В другом терминале запросите [бэкенд напрямую](http://localhost:8080/api/health), затем повторите запрос [через прокси Vite](http://localhost:5173/api/health). Сразу после фонового запуска Vite может ещё не принимать соединения, даже если у контейнера уже статус `Up`. В этом случае дождитесь `ready` в логах фронтенда и повторите запрос.

```bash
curl -fsS -i http://localhost:8080/api/health
curl -fsS -i http://localhost:5173/api/health
```

Оба запроса должны вернуть HTTP 200, заголовок `Content-Type: application/json` и тело `{"status":"ok"}`. Обработчик не обращается к внешним системам.

- Если первый запрос не проходит, посмотрите логи бэкенда командой `docker compose logs backend`.
- Если первый запрос успешен, а второй нет, посмотрите логи фронтенда (`docker compose logs frontend`) и проверьте [настройку прокси](frontend/vite.config.ts). Браузер обращается к `/api` на порту 5173. Vite пересылает запрос на `http://backend:8080` без изменения пути. Имя `backend` доступно внутри сети Compose.
- Главная и страница записи открываются без запросов к API. Доступность сервера проверяйте отдельно.

При отдельном размещении статической сборки настройте веб-сервер так, чтобы он направлял запросы к `/api` с того же домена, протокола и порта на бэкенд. Для прямого открытия ссылок вида `/book/consultation` сервер должен отдавать `index.html` приложения.

## Стек

- Бэкенд — Go и Chi v5.
- API — TypeSpec и OpenAPI 3.0. Из контракта генерируются маршруты и типы Go, а также клиентский SDK на TypeScript.
- Фронтенд — React, Mantine, TypeScript в строгом режиме и Vite. Для запроса к серверу [клиент](frontend/src/api/client.ts) предоставляет метод `healthApi.getHealth()`.
- Для зависимостей `api` и `frontend` используются npm workspaces с общим [package-lock.json](package-lock.json).

## Команды Docker Compose и mise

Каждую команду можно выполнить напрямую. Если установлен [mise](https://mise.jdx.dev/tasks/), доступны сокращения из [mise.toml](mise.toml).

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
| Запустить тесты бэкенда на Go | `docker compose run --rm --build tools go -C backend test -count=1 ./...` | `mise run test` |
| Запустить тесты фронтенда | `docker compose run --rm --build frontend npm test --workspace frontend` | — |
| Запустить линтеры Go, TypeScript и GitHub Actions | `docker compose run --rm --build tools check lint` | `mise run lint` |
| Перезаписать исходники Go и TypeScript по правилам форматирования | `docker compose run --rm --build tools check format` | `mise run format` |
| Проверить типы и собрать бэкенд и фронтенд | `docker compose run --rm --build tools check build` | `mise run build` |
| Выполнить все проверки и обе сборки | `docker compose run --rm --build tools check` | `mise run check` |

## Проверки качества и сборка

Выполните `mise run check` из корня проекта. В чистом клоне без mise используйте команду ниже. Запускать приложение заранее не нужно.

```bash
docker compose run --rm --build -T tools check
```

[Скрипт check](scripts/check) выполняет все проверки в одном контейнере `tools` и останавливается на первой ошибке.

1. `generate-check` сравнивает OpenAPI, серверный код Go и SDK с результатом генерации из TypeSpec.
2. golangci-lint проверяет Go, Oxlint — TypeScript и TSX, jactionlint — файлы GitHub Actions. Для проверки команд оболочки в шагах `run` jactionlint запускает ShellCheck.
3. gofmt и Oxfmt проверяют форматирование рукописных исходников.
4. `tsc -b` проверяет типы SDK, приложения и конфигурации Vite.
5. `go test -count=1 ./...` запускает тесты бэкенда, а `npm test` в каталоге фронтенда — тесты Vitest.
6. `go build` собирает сервер, а `vite build` — фронтенд для публикации.

`check` оставляет файлы проекта без изменений. Если генерация устарела, выполните `mise run generate` и проверьте разницу. Для исправления форматирования запустите `mise run format`. Команда перезаписывает рукописные файлы Go и TypeScript, включая тесты Go и `frontend/vite.config.ts`. Сгенерированный Go-код и SDK она пропускает. После исправлений повторите `mise run check`.

Команда `mise run build` проверяет типы TypeScript и собирает бэкенд и фронтенд. В режимах `build` и `check` копия фронтенда, декларации SDK, каталог `dist` и исполняемый файл сервера хранятся во временном каталоге контейнера и удаляются при выходе. Для сборки образов всех сервисов используйте `mise run docker-build`.

### Разовые команды

Сервис `tools` входит в профиль `tools` и запускается по запросу. Корень репозитория подключён в `/app`, поэтому изменения файлов сохраняются на хосте. Кеши Go и npm хранятся в именованных томах.

```bash
docker compose run --rm tools go version
docker compose run --rm tools node --version
docker compose run --rm tools npm --version
docker compose run --rm tools git --version
```

Чтобы запустить тесты бэкенда, выполните из корня проекта `mise run test` или команду Docker Compose. Запускать приложение, открывать браузер и генерировать API заранее не нужно.

```bash
docker compose run --rm --build tools go -C backend test -count=1 ./...
```

[Тест TestHealth](backend/internal/server/health_test.go) запускает временный HTTP-сервер через `httptest.NewServer` с обработчиком `server.NewHandler()`. Затем он отправляет `GET /api/health` и проверяет код HTTP 200, тип содержимого `application/json` и значение `"ok"` в поле `status`. При успехе Go выводит `ok` для пакета `internal/server`.

[Тесты фронтенда](frontend/src/App.test.tsx) проверяют содержимое главной, ссылки для разных типов встреч, прямое открытие страницы записи и возврат к выбору при неизвестном типе встречи. Vitest запускает их в jsdom без браузера и бэкенда.

Следующая команда проверяет типы и собирает фронтенд в одноразовом контейнере. После завершения команды Docker удаляет контейнер вместе с результатом сборки.

```bash
docker compose run --rm --build frontend npm run build --workspace frontend
```

## Работа с API-контрактом

Единственный источник описания HTTP API — [контракт TypeSpec](api/main.tsp). В нём задаются маршруты, операции и модели данных. При запуске [server.NewHandler()](backend/internal/server/handler.go) подключает сгенерированные маршруты к Chi и настраивает проверку входящих запросов по встроенной спецификации OpenAPI. Операция `getHealth` (`GET /api/health`) не требует параметров или тела запроса. [Обработчик](backend/internal/server/health.go) возвращает типизированный ответ, а сгенерированный адаптер записывает его в формате JSON.

| Результат генерации | Как он получается |
|---|---|
| [api/openapi.yaml](api/openapi.yaml) | [TypeSpec](https://typespec.io/docs/emitters/openapi3/openapi/) компилирует контракт в OpenAPI 3.0.0. OpenAPI Generator CLI проверяет спецификацию. |
| [backend/internal/api/generated.go](backend/internal/api/generated.go) | [oapi-codegen](https://github.com/oapi-codegen/oapi-codegen) создаёт из OpenAPI модели Go, маршруты Chi, строгие интерфейсы обработчиков и встроенную спецификацию. |
| [frontend/src/api/generated/](frontend/src/api/generated/) | [OpenAPI Generator](https://openapi-generator.tech/docs/generators/typescript-fetch/) создаёт из той же спецификации TypeScript SDK на базе Fetch API. |

**Не редактируйте результаты генерации вручную.** Они хранятся в Git, поэтому после клонирования проект запускается без генерации. Весь каталог SDK заменяется при генерации. Для собственного кода используйте файлы за его пределами.

### Как изменить API

1. Измените `api/main.tsp`.
2. Запустите `mise run generate` или `docker compose run --rm --build tools generate`.
3. Просмотрите `git diff` и `git status --short`, включая новые файлы SDK.
4. Выполните `mise run generate-check` или `docker compose run --rm --build tools generate-check`.
5. При необходимости обновите обработчики и клиентский код. Выполните [полную проверку](#проверки-качества-и-сборка).
6. Сохраните контракт и результаты генерации в одном коммите.

`generate` и `generate-check` используют контейнер `tools` и работают при остановленных сервисах. TypeSpec устанавливается из общего `package-lock.json` в образ, Java и генераторы также находятся в образе. При ошибке компиляции, валидации или генерации прежние файлы сохраняются. Команда `generate-check` повторяет генерацию во временном каталоге и выводит различия без изменения проекта. Она учитывает и лишние файлы SDK, даже если Git их ещё не отслеживает.

Сборка фронтенда проверяет SDK как [отдельный проект TypeScript](frontend/tsconfig.sdk.json). В шаблонах генератора есть свойства-параметры конструкторов, неиспользуемые импорты и параметры. Только для SDK отключены `erasableSyntaxOnly`, `noUnusedLocals` и `noUnusedParameters`. Режим `strict` включён и для SDK, и для приложения.

## Git-хуки и GitHub Actions

Хуки включаются по желанию в каждом клоне. Изучите [mise.toml](mise.toml) и [hk.pkl](hk.pkl). Если доверяете клону, выполните в его корне следующие команды.

```bash
mise install
mise run hooks-install
```

Для работы хуков Git должен видеть `mise` в `PATH`, а Docker должен быть запущен. Приложение запускать не нужно. Повторная установка не дублирует хуки. Чтобы отключить их в этом клоне, выполните `mise run hooks-uninstall`. Команды Docker Compose и CI работают без mise и hk.

- `pre-commit` проверяет состояние индекса. hk временно убирает неподготовленные изменения и восстанавливает их после проверки. Запускаются golangci-lint, Oxlint с запретом предупреждений, jactionlint, gofmt и Oxfmt. Хук не исправляет файлы и не добавляет изменения в индекс.
- `commit-msg` передаёт сообщение в commitlint для проверки по [Conventional Commits](https://www.conventionalcommits.org/ru/v1.0.0/). По договорённости описание пишем на русском. Язык автоматически не проверяется.
- `pre-push` запускает полный `check` для текущего рабочего дерева, включая незакоммиченные правки. Ошибка останавливает отправку.

Подходящие сообщения — `docs: уточнён запуск проекта` и `fix(api): исправлен ответ сервера`. Сообщение `обновление` не пройдёт проверку, поскольку в нём нет типа и разделителя `:`.

При прямом запуске `check pre-commit` проверяет рабочее дерево. Команда с `printf` передаёт сообщение в [commitlint](commitlint.config.mjs) через стандартный ввод.

```bash
docker compose run --rm --build -T tools check pre-commit
printf '%s\n' 'ci: добавлена проверка проекта' |
  docker compose run --rm --build -T --workdir /opt/commitlint tools \
    ./node_modules/.bin/commitlint --config ./commitlint.config.mjs
```

При ошибке форматирования выполните `mise run format`, просмотрите `git diff` и добавьте в индекс только нужные изменения через `git add -p`. Проверьте `git diff --cached` и повторите коммит. Если commitlint отклонил сообщение, исправьте его и снова запустите `git commit`. Если push заблокирован, устраните причину из вывода `mise run check`, сохраните исправления в коммите и повторите отправку.

При каждом `push` и `pull_request` [Quality](.github/workflows/quality.yml) проверяет конфигурацию Compose и выполняет полный `check` в чистой копии, которую `actions/checkout` получает для этого события. [Workflow Хекслета](.github/workflows/hexlet-check.yml) работает независимо.

## Требования учебного проекта

Разработайте совместно с ИИ сервис для бронирования календаря.

### Пользовательский сценарий

1. Владелец календаря создаёт тип встречи «Консультация», указывает описание и длительность 30 минут.
2. Гость без регистрации выбирает тип встречи «Консультация».
3. Гость открывает календарь со свободными слотами на ближайшие 14 календарных дней.
4. Гость выбирает подходящую дату и время, например с 10:00 до 10:30, и подтверждает запись.
5. Сервис сохраняет запись и исключает пересекающиеся интервалы из доступных слотов всех типов встреч.
6. Владелец открывает список предстоящих встреч и видит созданную запись.

### Обязательные функции и ограничения

#### Владелец

- Создание типов встреч с названием, описанием и длительностью.
- Просмотр общего списка предстоящих встреч всех типов.

#### Гость

- Выбор типа встречи без регистрации.
- Просмотр календаря доступных слотов.
- Бронирование свободного слота.

#### Правила бронирования

- Окно записи составляет 14 календарных дней и ежедневно сдвигается.
- Длительность слота соответствует длительности выбранного типа встречи.
- Полные и частичные пересечения встреч запрещены, включая встречи разных типов.
- Следующая встреча может начинаться сразу после окончания предыдущей.
- Одновременные запросы не должны приводить к двойному бронированию.
- Начало окна записи, рабочие часы, часовой пояс и шаг доступных стартов фиксируются в спецификации.

#### Ограничения приложения

- Один заранее заданный владелец календаря.
- Отсутствие авторизации и личных кабинетов.
- Отсутствие интеграций с внешними календарями.
- Допускается хранение данных в памяти процесса со сбросом записей при перезапуске.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
