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
- Фронтенд — React, Mantine, TypeScript в строгом режиме и Vite. Зависимости устанавливаются через npm workspaces с одним `package-lock.json`.
- Окружение разработки — Docker Compose с Watch и BuildKit. Для коротких команд можно использовать mise.

При открытии стартовой страницы React проверяет доступность бэкенда через метод `HealthApi.getHealth()` клиентского SDK. Из TypeSpec генерируются спецификация OpenAPI 3.0, код сервера и сам SDK.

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
| Фронтенд | [localhost:5173](http://localhost:5173/) | «Календарь звонков» и после успешной проверки «API доступен» |
| Бэкенд | [localhost:8080/api/health](http://localhost:8080/api/health) | HTTP 200 и `{"status":"ok"}` |

Пока страница ждёт ответа, она показывает индикатор загрузки и текст «Проверяем доступность API…». Если бэкенд недоступен или вернул некорректный ответ, на странице появится сообщение об ошибке. Чтобы повторить проверку, обновите страницу.

Compose синхронизирует `frontend/src/` и `frontend/index.html`. Vite обновляет React-компоненты через HMR. При изменении кода Go Compose пересобирает и перезапускает бэкенд. Для остановки нажмите Ctrl+C.

Браузер запрашивает `GET /api/health` с того же адреса и порта, с которых загружена страница. В режиме разработки Vite пересылает запросы к `/api` на `http://backend:8080` в сети Compose, сохраняя путь. При размещении статической сборки отдельно настройте веб-сервер так, чтобы он направлял запросы к `/api` с того же домена, протокола и порта на бэкенд.

Из другого терминала можно проверить бэкенд напрямую и через прокси Vite.

```bash
curl -fsS -i http://localhost:8080/api/health
curl -fsS -i http://localhost:5173/api/health
```

Сервер возвращает HTTP 200, заголовок `Content-Type: application/json` и тело `{"status":"ok"}`. Проверка не обращается к внешним системам.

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
| Запустить тесты бэкенда на Go | `docker compose run --rm --build tools go -C backend test -count=1 ./...` | `mise run test` |
| Запустить линтеры Go, TypeScript и GitHub Actions | `docker compose run --rm --build tools check lint` | `mise run lint` |
| Исправить форматирование Go и TypeScript | `docker compose run --rm --build tools check format` | `mise run format` |
| Проверить типы и собрать бэкенд и фронтенд | `docker compose run --rm --build tools check build` | `mise run build` |
| Выполнить все проверки и обе сборки | `docker compose run --rm --build tools check` | `mise run check` |

### Проверки качества и сборка

Из корня проекта выполните `mise run check` или `docker compose run --rm --build tools check`. Команда работает в чистом клоне при остановленных сервисах. Для загрузки образов и зависимостей нужен доступ к реестрам. Запускать приложение, устанавливать npm-пакеты на хосте и генерировать API заранее не нужно.

В одном контейнере `tools` последовательно выполняются следующие этапы.

1. `generate-check` сравнивает OpenAPI, серверный код Go и SDK с результатом генерации из TypeSpec.
2. golangci-lint проверяет Go, Oxlint — TypeScript и TSX, jactionlint — файлы GitHub Actions.
3. gofmt и Oxfmt проверяют форматирование рукописных исходников.
4. `tsc -b` проверяет типы SDK, приложения и конфигурации Vite.
5. `go test -count=1 ./...` запускает тесты бэкенда.
6. `go build` собирает сервер, а `vite build` — фронтенд для публикации.

`check` останавливается на первой ошибке и оставляет файлы проекта без изменений. Если генерация устарела, выполните `mise run generate` и проверьте разницу. Для исправления форматирования запустите `mise run format`. Команда перезаписывает рукописные файлы Go и TypeScript, включая тесты Go и `frontend/vite.config.ts`. Сгенерированный Go-код и SDK она пропускает. После исправлений повторите `mise run check`.

Для проверки сборки кода отдельно используйте `mise run build`. В режимах `build` и `check` копия фронтенда, декларации SDK, каталог `dist` и исполняемый файл сервера хранятся во временном каталоге контейнера и удаляются при выходе. Для сборки образов всех сервисов используйте `mise run docker-build`.

### Git-хуки и GitHub Actions

Хуки включаются по желанию в каждом клоне. Проверьте содержимое `mise.toml` и `hk.pkl`, затем в корне доверенного клона выполните:

```bash
mise install
mise run hooks-install
```

Для работы хуков Git должен видеть `mise` в `PATH`, а Docker должен быть запущен. Приложение запускать не нужно. Повторная установка не дублирует хуки. Чтобы отключить их в этом клоне, выполните `mise run hooks-uninstall`. Команды Docker Compose и CI работают без mise и hk.

- `pre-commit` проверяет состояние индекса. hk временно убирает неподготовленные изменения и восстанавливает их после проверки. Запускаются golangci-lint, Oxlint с запретом предупреждений, jactionlint, gofmt и Oxfmt. Хук не исправляет файлы и не добавляет изменения в индекс.
- `commit-msg` передаёт сообщение в commitlint для проверки по [Conventional Commits](https://www.conventionalcommits.org/ru/v1.0.0/). По договорённости описание пишем на русском. Язык автоматически не проверяется.
- `pre-push` запускает полный `check` для текущего рабочего дерева, включая незакоммиченные правки. Ошибка останавливает отправку.

Подходящие сообщения — `docs: уточнён запуск проекта` и `fix(api): исправлен ответ сервера`. Сообщение `обновление` не пройдёт проверку, поскольку в нём нет типа и разделителя `:`.

Короткую проверку можно запустить отдельно для рабочего дерева. Сообщение можно проверить через стандартный ввод:

```bash
docker compose run --rm --build -T tools check pre-commit
printf '%s\n' 'ci: добавлена проверка проекта' |
  docker compose run --rm --build -T --workdir /opt/commitlint tools \
    ./node_modules/.bin/commitlint --config ./commitlint.config.mjs
```

При ошибке форматирования выполните `mise run format`, просмотрите `git diff` и добавьте в индекс только нужные изменения через `git add -p`. Проверьте `git diff --cached` и повторите коммит. Если commitlint отклонил сообщение, исправьте его и снова запустите `git commit`. Если push заблокирован, устраните причину из вывода `mise run check`, сохраните исправления в коммите и повторите отправку.

При каждом `push` и `pull_request` [Quality](.github/workflows/quality.yml) проверяет конфигурацию Compose и выполняет полный `check` в чистой копии кода события. [Workflow Хекслета](.github/workflows/hexlet-check.yml) работает независимо.

### Разовые команды

Сервис `tools` запускается по запросу. Корень репозитория подключён в `/app`, поэтому изменения файлов сохраняются на хосте. Кеши Go и npm хранятся в именованных томах.

```bash
docker compose run --rm tools go version
docker compose run --rm tools node --version
docker compose run --rm tools npm --version
docker compose run --rm tools git --version
```

Чтобы запустить тесты бэкенда, выполните из корня проекта `mise run test` или команду Docker Compose. Запускать приложение и генерировать API заранее не нужно.

```bash
docker compose run --rm --build tools go -C backend test -count=1 ./...
```

Дымовой тест `TestHealth` запускает временный HTTP-сервер с обработчиком приложения на свободном порту. Он отправляет `GET /api/health` и проверяет код HTTP 200, тип содержимого `application/json` и значение `"ok"` в поле `status`. При успехе Go выводит `ok` для пакета `internal/server`.

Следующая команда проверяет типы и собирает фронтенд в одноразовом контейнере. После завершения команды Docker удаляет контейнер вместе с результатом сборки.

```bash
docker compose run --rm --build frontend npm run build --workspace frontend
```

## Работа с API-контрактом

Единственный источник описания HTTP API — [контракт TypeSpec](api/main.tsp). В нём задаются маршруты, операции и модели данных. При запуске [сервер](backend/internal/server/handler.go) подключает сгенерированные маршруты к Chi и настраивает проверку входящих запросов по встроенной спецификации OpenAPI. Операция `getHealth` (`GET /api/health`) не требует параметров или тела запроса. [Обработчик](backend/internal/server/health.go) возвращает типизированный ответ, а сгенерированный адаптер записывает его в формате JSON.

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
