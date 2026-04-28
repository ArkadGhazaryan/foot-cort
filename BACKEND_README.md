# Food Court Armenia Backend

Backend сделан на Node.js + Express + SQLite.

## 1. Установить Node.js

Скачай LTS-версию:

https://nodejs.org/

После установки проверь в новом терминале:

```bash
node -v
npm -v
```

Если PowerShell блокирует `npm`, используй:

```powershell
npm.cmd -v
```

## 2. Создать .env

Скопируй `.env.example` в `.env`:

```powershell
copy .env.example .env
```

По умолчанию SQLite-база хранится в файле:

```text
food-court.sqlite
```

## 3. Установить зависимости

```powershell
npm.cmd install
```

## 4. Запустить сайт с backend

```powershell
npm.cmd start
```

Открыть:

```text
http://localhost:3000
```

## Что хранится в SQLite

- `products` - товары
- `users` - зарегистрированные пользователи
- `orders` - заказы

Frontend продолжает работать через `localStorage`, если открыть HTML напрямую. Если открыть сайт через `http://localhost:3000`, данные синхронизируются с SQLite.
