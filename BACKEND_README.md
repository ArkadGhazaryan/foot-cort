# Food Court Armenia Backend

Backend сделан на Node.js + Express + MongoDB.

## 1. Установить Node.js

Скачай LTS версию:

https://nodejs.org/

После установки проверь в новом терминале:

```bash
node -v
npm -v
```

## 2. Установить MongoDB

Вариант для обучения:

```text
MongoDB Community Server
mongodb://127.0.0.1:27017/food-court-armenia
```

Или можно использовать MongoDB Atlas и вставить ссылку в `.env`.

## 3. Создать .env

Скопируй `.env.example` в `.env`:

```bash
copy .env.example .env
```

## 4. Установить зависимости

```bash
npm install
```

## 5. Запустить сайт с backend

```bash
npm start
```

Открыть:

```text
http://localhost:3000
```

## Что хранится в MongoDB

- `products` - товары
- `users` - зарегистрированные пользователи
- `orders` - заказы

Frontend продолжает работать через `localStorage`, если открыть HTML напрямую. Если открыть сайт через `http://localhost:3000`, данные синхронизируются с MongoDB.
