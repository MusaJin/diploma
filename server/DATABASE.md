# Настройка базы данных PostgreSQL

## 1. Установка PostgreSQL

Если PostgreSQL ещё не установлен:

- **Windows:** скачайте установщик с [postgresql.org](https://www.postgresql.org/download/windows/) или используйте [PostgreSQL в portable-виде](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads).
- **Через Chocolatey:** `choco install postgresql`
- **Docker:** `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=diploma_db postgres:16`

После установки сервер PostgreSQL должен быть запущен (порт 5432).

---

## 2. Создание базы данных

**Вариант А — через psql (командная строка):**

```bash
# Войти под пользователем postgres (или вашим суперпользователем)
psql -U postgres

# В консоли PostgreSQL:
CREATE USER diploma_user WITH PASSWORD 'your_password';
CREATE DATABASE diploma_db OWNER diploma_user;
\q
```

**Вариант Б — только база (логин под postgres):**

```bash
psql -U postgres -c "CREATE DATABASE diploma_db;"
```

Тогда в `.env` укажите пользователя и пароль от вашего PostgreSQL (например, `postgres`).

**Вариант В — pgAdmin / DBeaver / другой клиент:**  
Создайте новую базу с именем `diploma_db`.

---

## 3. Файл .env

В папке `server` создайте файл `.env` (скопируйте из `.env.example`):

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/diploma_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3000
```

Замените:

- `USER` — имя пользователя PostgreSQL (например, `postgres` или `diploma_user`);
- `PASSWORD` — пароль этого пользователя;
- имя базы `diploma_db` можно изменить, если создали другую.

---

## 4. Применение схемы (таблицы)

В папке `server` выполните:

```bash
npm run db:migrate
```

При первом запуске Prisma создаст папку `prisma/migrations` и таблицы: `users`, `news`, `resources`.

Если нужно только «подтянуть» схему без миграций (например, для быстрого прототипа):

```bash
npm run db:push
```

---

## 5. Проверка

Запустите сервер:

```bash
npm run dev
```

Если в логах нет ошибок подключения к БД — база настроена верно.
