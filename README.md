# Основа — полноценный веб-сайт на TypeScript

**Стек:** React 18 + React Router 6 + Vite (клиент) · Express (сервер) · PostgreSQL · TypeScript везде.

## Возможности

- Отдельные страницы и маршруты: главная, о проекте, вход, регистрация, профиль, настройки, 404.
- Шапка с меню пользователя и подвал на всех страницах.
- Регистрация и вход, сессия в httpOnly-cookie, защищённые и гостевые маршруты.
- Настройки: смена имени, email и пароля; загрузка, замена и удаление фото профиля
  с обрезкой перед сохранением. Фото отображается в шапке сайта.
- Светлая и тёмная темы (и режим «Авто», следующий за системой) и переключение языка интерфейса
  (русский, английский; новые языки добавляются одним файлом). Переключатели есть в выезжающем
  меню шапки (у гостей и у авторизованных) и на странице настроек.

## Быстрый старт

Требуется Node.js 18+ и PostgreSQL (в Docker или установленный локально).

```bash
# 1. Зависимости для корня, сервера и клиента
npm run install:all

# 2. База данных
#    вариант А — PostgreSQL в Docker:
npm run db:up
#    вариант Б — свой PostgreSQL: создайте пустую базу, например
#    CREATE DATABASE app_db;   (в psql)

# 3. Переменные окружения сервера
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
#    задайте DATABASE_URL под вашу базу и замените JWT_SECRET на длинную случайную строку

# 4. Создание таблиц (users и user_avatars)
npm run migrate

# 5. Запуск клиента и сервера одновременно
npm run dev
```

Откройте **http://127.0.0.1:5173**. API работает на http://localhost:4000, а запросы `/api/*` клиент
проксирует через Vite — поэтому cookie с сессией работает без настройки CORS.

Формат `DATABASE_URL`: `postgres://ПОЛЬЗОВАТЕЛЬ:ПАРОЛЬ@localhost:5432/ИМЯ_БАЗЫ`.
Спецсимволы в пароле (`@`, `#`, `/`, `:`) нужно URL-кодировать.

## Схема базы данных

```sql
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_avatars (
  user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  data       BYTEA        NOT NULL,
  mime       VARCHAR(30)  NOT NULL,
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
```

`npm run migrate` выполняет именно этот SQL и безопасен для повторного запуска.

## Структура

```
├── docker-compose.yml            PostgreSQL для разработки
├── server/
│   └── src/
│       ├── index.ts              Приложение Express, middleware, раздача фронтенда в продакшене
│       ├── config.ts             Чтение и проверка переменных окружения
│       ├── db/pool.ts            Пул подключений к PostgreSQL
│       ├── db/migrate.ts         Создание таблиц
│       ├── db/users.ts           Запросы к пользователям, публичное представление
│       ├── lib/http.ts           Единый формат ошибок API (sendError)
│       ├── lib/validation.ts     Общие схемы Zod (имя, email, пароль)
│       ├── middleware/auth.ts    JWT, параметры cookie, requireAuth
│       └── routes/
│           ├── auth.ts           Регистрация, вход, выход, текущий пользователь
│           └── profile.ts        Имя, email, пароль, фото профиля
└── client/
    ├── public/theme-init.js      Ставит тему до отрисовки страницы (без «вспышки»)
    └── src/
        ├── App.tsx               Все маршруты
        ├── api.ts                Типизированный клиент API
        ├── context/AuthContext.tsx     Состояние авторизации
        ├── i18n/                 Языки: реестр, контекст, словари (locales/ru.ts, locales/en.ts)
        ├── theme/ThemeContext.tsx      Тема: светлая / тёмная / авто
        ├── lib/                  cropImage.ts (обрезка фото в браузере), errors.ts
        ├── components/           Header, Footer, Layout, UserMenu, PreferencesMenu,
        │                         PreferencesControls, Avatar, AvatarCropper, FormField,
        │                         RouteGuards, settings/*
        ├── pages/                Каждая страница — отдельный файл
        └── styles.css            Токены светлой и тёмной палитр + стили компонентов
```

## Маршруты фронтенда

| Путь        | Страница      | Доступ                |
|-------------|---------------|-----------------------|
| `/`         | HomePage      | все                   |
| `/about`    | AboutPage     | все                   |
| `/login`    | LoginPage     | только гости          |
| `/register` | RegisterPage  | только гости          |
| `/profile`  | ProfilePage   | только авторизованные |
| `/settings` | SettingsPage  | только авторизованные |
| `*`         | NotFoundPage  | все                   |

Авторизованный пользователь, открывший `/login` или `/register`, перенаправляется в профиль.
Неавторизованный, открывший закрытую страницу, попадает на `/login` и после входа возвращается обратно.

## API

| Метод и путь                | Описание                                                        |
|-----------------------------|-----------------------------------------------------------------|
| `POST   /api/auth/register` | `{ name, email, password }` — регистрация                       |
| `POST   /api/auth/login`    | `{ email, password }` — вход                                    |
| `POST   /api/auth/logout`   | Сброс cookie сессии                                             |
| `GET    /api/auth/me`       | Текущий пользователь                                            |
| `PATCH  /api/profile`       | `{ name, email, currentPassword? }` — пароль обязателен при смене email |
| `PUT    /api/profile/password` | `{ currentPassword, newPassword }` — смена пароля            |
| `GET    /api/profile/avatar`   | Фото текущего пользователя                                   |
| `PUT    /api/profile/avatar`   | Тело запроса — сам файл (JPEG/PNG/WebP, до 1 МБ)             |
| `DELETE /api/profile/avatar`   | Удаление фото                                                |
| `GET    /api/health`        | Проверка доступности API и базы                                 |

Все маршруты `/api/profile/*` требуют авторизации.

### Формат ошибок

Сервер не привязан к языку: он возвращает **коды** ошибок, а тексты на нужном языке подставляет клиент.

```json
{ "code": "validation_failed", "errors": { "email": "email_invalid", "password": "password_too_short" } }
```

`code` — общая причина, `errors` — коды по полям формы (есть не всегда). Перевод кода `xxx` лежит
в словаре под ключом `error.xxx`.

## Тема и язык

**Тема.** Выбор «Светлая / Тёмная / Авто» хранится в `localStorage` (`app.theme`); по умолчанию — «Авто»,
то есть сайт следует настройке ОС и переключается вместе с ней. Тема применяется атрибутом
`data-theme` на `<html>`; все цвета вынесены в CSS-переменные в начале `client/src/styles.css`
(блоки `:root` и `:root[data-theme="dark"]`).

**Язык.** Выбор хранится в `localStorage` (`app.language`). Если его нет, язык определяется по настройкам
браузера, а при отсутствии подходящего берётся русский. Язык также ставится в `<html lang>`.

### Как добавить новый язык

1. Скопируйте `client/src/i18n/locales/en.ts` в `client/src/i18n/locales/de.ts` (или другой код),
   переименуйте экспорт и переведите значения. Набор ключей проверяет TypeScript: пропущенный или
   лишний ключ не даст собрать проект.
2. Добавьте язык одной строкой в `client/src/i18n/languages.ts`:

   ```ts
   import { de } from "./locales/de";
   // ...
   { code: "de", label: "Deutsch", locale: "de-DE", messages: de },
   ```

Переключатели, сохранение выбора, автоопределение, формат дат и `<html lang>` подхватятся сами.
Серверную часть менять не нужно.

### Как добавить новый текст

Добавьте ключ в `client/src/i18n/locales/ru.ts` (это базовый словарь) и во все остальные языки,
затем используйте `t("ваш.ключ")` из хука `useI18n()`. Подстановки: `t("profile.greeting", { name })` и
`{name}` в строке. Фрагменты в обратных кавычках внутри строки выводятся как `<code>` (компонент `RichText`).

## Продакшен

```bash
npm run build
NODE_ENV=production node server/dist/index.js
```

В режиме `NODE_ENV=production` сервер сам раздаёт `client/dist` и отвечает `index.html` на
любые не-API пути, так что прямые ссылки вроде `/profile` работают. Cookie при этом выставляется
с флагом `Secure` — сайт должен работать по HTTPS. Перед выкладкой задайте настоящие `JWT_SECRET`,
`DATABASE_URL` и `CLIENT_ORIGIN`.

## Что учтено по безопасности

- пароли хранятся как bcrypt-хэши (12 раундов), в ответах API их нет;
- токен лежит в httpOnly-cookie с `SameSite=Lax` и недоступен из JavaScript;
- запросы к БД параметризованы, входные данные проверяются Zod;
- смена email и пароля требует текущий пароль;
- тип загружаемого фото проверяется по сигнатуре файла, а не по заголовку;
- на регистрацию, вход и изменение профиля действует ограничение частоты запросов;
- при неизвестном email время ответа выравнивается, чтобы нельзя было перебирать адреса;
- Helmet выставляет защитные HTTP-заголовки.

## Частые проблемы

- **ERR_CONNECTION_REFUSED в браузере** — откройте именно `http://127.0.0.1:5173` (с портом) и убедитесь,
  что оба процесса запущены (`npm run dev` из корня).
- **Ошибка 500 при входе после обновления** — не выполнена миграция: `npm run migrate`.
- **`Не задана переменная окружения`** — нет файла `server/.env`.
- **В продакшене не открывается окно обрезки фото** — в CSP должен быть разрешён `blob:` для картинок
  (`server/src/index.ts` это уже делает).
