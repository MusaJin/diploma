# Документация проекта (для диплома)

Документация ведётся для использования при написании текста дипломной работы. Структура разделов удобна для переноса в главы диплома и для последующего дополнения ассистентом.

---

## 1. Общие сведения о проекте

### 1.1 Назначение системы

Система предназначена для **рассылки новостей и образовательных ресурсов вуза**: студенты и преподаватели получают доступ к новостям и ресурсам через мобильное приложение, контент управляется через веб-панель администратора.

### 1.2 Состав системы

- **Сервер (backend)** — REST API, аутентификация, БД, загрузка файлов.
- **Админ-панель (web)** — управление новостями и ресурсами (CRUD), вход по логину/паролю.
- **Мобильное приложение (Expo/React Native)** — просмотр новостей и ресурсов, опциональная авторизация, профиль.

### 1.3 Структура репозитория

```
diploma/
├── server/     # Backend (Node.js, Express, Prisma, PostgreSQL)
├── admin/      # Админ-панель (Vite, React, TypeScript)
├── mobile/     # Мобильное приложение (Expo, React Native, TypeScript)
└── docs/       # Документация (этот каталог)
```

---

## 2. Архитектура и технологии

### 2.1 Backend (сервер)

| Компонент | Технология |
|-----------|------------|
| Язык, runtime | JavaScript (ES modules), Node.js |
| Фреймворк | Express |
| БД | PostgreSQL |
| ORM | Prisma |
| Аутентификация | JWT (jsonwebtoken), bcrypt для хеширования паролей |
| Загрузка файлов | Multer |
| Валидация входных данных | Zod |
| CORS, куки | cors, cookie-parser |

**Структура сервера (`server/src/`):**

- `app.js` — настройка Express (CORS, cookie-parser, маршруты, раздача статики `uploads/`, глобальный обработчик ошибок).
- `index.js` — запуск HTTP-сервера.
- `config/` — конфигурация (переменные окружения, подключение к БД).
- `middleware/` — auth (JWT из cookie или заголовка Authorization), requireRole, asyncHandler, errorHandler.
- `modules/auth/` — регистрация, вход, выход, GET /me (маршруты, контроллер, сервис, валидация).
- `modules/users/` — управление пользователями (только для администратора).
- `modules/news/` — CRUD новостей (список с пагинацией, получение по id, создание, обновление, удаление).
- `modules/resources/` — CRUD образовательных ресурсов (типы: link, file, course).
- `modules/upload/` — загрузка изображений (POST /api/upload), сохранение в `uploads/`, доступ по `/uploads/...`.

### 2.2 Админ-панель

| Компонент | Технология |
|-----------|------------|
| Сборка | Vite 5 |
| Язык | TypeScript |
| UI | React 18 |
| Маршрутизация | React Router DOM v6 |
| HTTP-клиент | Axios (withCredentials для куков) |

**Структура (`admin/src/`):**

- `App.tsx`, `main.tsx` — точка входа и корневой компонент.
- `auth/AuthContext.tsx` — контекст авторизации (логин, проверка сессии, редирект на /login при 401).
- `api/client.ts` — экземпляр Axios (baseURL, cookie, сброс Content-Type для FormData при загрузке файлов).
- `api/types.ts` — типы (News, Resource, User и др.).
- `pages/` — Login, Layout (оболочка с навигацией), NewsList, NewsEdit, ResourcesList, ResourceEdit.
- В NewsEdit: выбор и превью изображений, drag-and-drop порядка, модальное окно-слайдер по клику на превью, загрузка файлов только при нажатии «Сохранить».

Авторизация: JWT хранится в httpOnly-куке; при 401 редирект на /login только если текущий путь не /login (избежание цикла).

### 2.3 Мобильное приложение

| Компонент | Технология |
|-----------|------------|
| Фреймворк | Expo (SDK 54) |
| Язык | TypeScript |
| UI | React Native, React 19.x |
| Навигация | React Navigation (native-stack, bottom-tabs) |
| HTTP | Axios |
| Хранение токена | AsyncStorage (для Bearer при запросах к API) |
| Safe Area | react-native-safe-area-context |

**Структура (`mobile/src/`):**

- Точка входа: `index.ts` → `App.tsx` (SafeAreaProvider, AppProviders, RootNavigator).
- `app/router/` — RootNavigator (стек: Main — вкладки, NewsDetail, Login), кастомный заголовок с SafeAreaView для экранов «Новость» и «Вход»; вкладки: Новости, Ресурсы, Профиль.
- `app/providers/` — AppProviders (AuthProvider).
- `features/auth/model/AuthContext.tsx` — логин, выход, refreshUser, хранение пользователя и токена.
- `entities/news/` — api (getList, getById), типы (News, NewsListResponse).
- `entities/resource/` — api, типы.
- `entities/user/` — типы пользователя.
- `shared/config/api.ts` — базовый URL API (в dev: из EXPO_PUBLIC_API_HOST или из hostUri/debuggerHost Expo для работы с телефона).
- `shared/lib/api/client.ts` — Axios с Bearer-токеном из storage, таймаут 15 с.
- `shared/lib/storage/tokenStorage.ts` — сохранение/чтение токена (AsyncStorage).
- `pages/` — NewsListScreen (список с обложкой — первое изображение), NewsDetailScreen (слайдер изображений на всю ширину, точки-индикаторы), ResourcesListScreen, ProfileScreen (вход/профиль), LoginScreen.

Просмотр новостей и ресурсов доступен без авторизации; вход — с экрана «Профиль» (кнопка «Войти» → экран входа).

---

## 3. База данных и модели данных

### 3.1 СУБД и миграции

- **СУБД:** PostgreSQL.
- **Подключение:** через переменную окружения `DATABASE_URL` (формат Prisma).
- **Миграции:** Prisma (`prisma migrate dev`, `prisma db push`), схема в `server/prisma/schema.prisma`.

### 3.2 Модели (Prisma)

- **User** — id (cuid), email (unique), passwordHash, role (enum: student, teacher, admin), fullName, createdAt.
- **News** — id (autoincrement), title, date, text (optional), images (массив строк — пути к файлам, например `/uploads/...`), createdAt, updatedAt.
- **Resource** — id (cuid), title, description (optional), type (enum: link, file, course), urlOrPath, category (optional), createdAt.

Связи: отдельные сущности без внешних ключей между News/Resource и User (автор при необходимости может быть добавлен позже).

---

## 4. API (REST)

Базовый путь: `/api`. Все ответы в формате JSON (кроме 204 при удалении и статики `/uploads/...`).

### 4.1 Аутентификация

- `POST /api/auth/register` — регистрация (email, password, роль и т.д. по валидации).
- `POST /api/auth/login` — вход; при успехе выдача JWT (в теле и/или в httpOnly-куке в зависимости от реализации).
- `POST /api/auth/logout` — выход (очистка куки на сервере).
- `GET /api/auth/me` — текущий пользователь (требуется авторизация).

### 4.2 Пользователи

- Маршруты управления пользователями (для роли admin): в `modules/users/` (список, создание, обновление и т.д. по текущей реализации).

### 4.3 Новости

- `GET /api/news` — список с пагинацией (query: page, limit); доступно без авторизации.
- `GET /api/news/:id` — одна новость; доступно без авторизации.
- `POST /api/news` — создание (admin); тело: title, text, images (массив путей).
- `PUT /api/news/:id` — обновление (admin).
- `DELETE /api/news/:id` — удаление (admin).

### 4.4 Ресурсы

- `GET /api/resources` — список ресурсов (с пагинацией/фильтрами по текущей реализации).
- `GET /api/resources/:id` — один ресурс.
- `POST /api/resources` — создание (admin).
- `PUT /api/resources/:id` — обновление (admin).
- `DELETE /api/resources/:id` — удаление (admin).

### 4.5 Загрузка файлов

- `POST /api/upload` — загрузка одного файла (поле `file`), только изображения (JPEG, PNG, GIF, WebP), лимит размера (например 5 MB). Доступ: admin. Ответ: `{ path: "/uploads/..." }`.

Статика: файлы из `server/uploads/` отдаются по маршруту `/uploads/...`.

---

## 5. Безопасность и аутентификация

- **Пароли:** хеширование bcrypt при регистрации и проверка при входе.
- **JWT:** подпись секретом (JWT_SECRET), проверка в middleware; при веб-админке токен в httpOnly-куке; при мобильном приложении — в заголовке `Authorization: Bearer <token>` (токен из AsyncStorage).
- **Права доступа:** middleware `requireRole(Role.admin)` на маршрутах создания/обновления/удаления новостей, ресурсов и загрузки файлов. Просмотр новостей и ресурсов — без обязательной авторизации.
- **CORS:** разрешённые origin (localhost для админки и при необходимости для мобильной отладки), credentials: true для куков.

---

## 6. Запуск и развёртывание

### 6.1 Требования

- Node.js (рекомендуется LTS, для Expo 54 — не ниже указанной в документации Expo версии).
- PostgreSQL (локально или облачный инстанс).
- Для мобильного приложения: Expo Go на устройстве или эмулятор; при запуске на физическом устройстве — тот же Wi‑Fi и при необходимости EXPO_PUBLIC_API_HOST в .env (IP компьютера).

### 6.2 Сервер

```bash
cd server
cp .env.example .env   # задать DATABASE_URL, JWT_SECRET и др.
npm install
npx prisma migrate dev # или db push
npm run dev
```

Сервер по умолчанию слушает порт из конфига (например 3000).

### 6.3 Админ-панель

```bash
cd admin
npm install
npm run dev
```

Обычно доступна по http://localhost:5173. В .env или конфиге задаётся VITE_API_URL (адрес backend).

### 6.4 Мобильное приложение

```bash
cd mobile
npm install
npm start
```

Далее: открыть в Expo Go по QR-коду или запустить на эмуляторе (например, клавиша `a` для Android). Для доступа к API с телефона задать в .env переменную EXPO_PUBLIC_API_HOST (IP компьютера в сети) или использовать автоматическое определение хоста из Expo (hostUri/debuggerHost).

---

## 7. Примечания для текста диплома

- **Введение/цели:** можно описать цель — система для доставки новостей и образовательных ресурсов вуза с мобильным клиентом и веб-управлением контентом.
- **Архитектура:** трёхзвенная (клиенты — веб-админка и мобильное приложение; сервер приложений; БД). REST API как единая точка входа для обоих клиентов.
- **Реализация:** раздельно описать backend (Express, Prisma, JWT, загрузка файлов), веб-приложение (React, Vite, работа с формами и превью), мобильное приложение (Expo, навигация, безопасные отступы, офлайн-доступ к контенту после загрузки — если реализовано).
- **Безопасность:** раздел про аутентификацию, роли, хранение токена (куки vs заголовок), ограничение загрузки файлов по типу и размеру.
- **Тестирование и выводы:** при необходимости добавить описание тестов и сценариев использования; в выводах — достижение целей, возможные улучшения (пуш-уведомления, кэш, офлайн-режим и т.д.).

При написании диплома можно ссылаться на этот документ по разделам (например: «как описано в документации проекта, раздел 4.3») и при необходимости расширять его новыми подразделами (например, «4.3.1 Формат пагинации», «5.1 Выбор JWT» и т.д.).
