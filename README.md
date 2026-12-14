1. О проекте

Веб-ассистент турбазы на Next.js и MCP-сервере на Python. Бронирование домиков, дополнительные услуги, заселение, погода и чат.

2. Возможности

| Инструмент | Что делает | Подтверждение |
|---|---|---|
| find_free_cabins | найти свободные домики | нет |
| calculate_stay_price | расчёт стоимости проживания | нет |
| get_occupancy | показать загрузку турбазы | нет |
| create_booking | создание брони | нет |
| add_service | добавление услуги | нет |
| check_in_guest | заселние | нет |
| check_out_guest | выселение | да |
| cancel_booking | отмена брони | да |
| get_weather | получение погоды | нет |

ресурсы: bookings://list, bookings://{booking.id}, cabins://catalog, services://list
промпт: plan_stay

3. Запуск

Модель: ollama pull qwen3:4b-instruct
В папке сервера, Windows: py -m venv .venv, потом .venv\Scripts\Activate.ps1
На macOS и Linux: python3 -m venv .venv, потом source .venv/bin/activate
Дальше: pip install -r requirements.txt, база создается автоматически при запуске сервера
Запуск на Windows: $env:MCP_TOKEN="сюда вставить токен", потом python server.py
На macOS и Linux: MCP_TOKEN=сюда токен, потом python server.py
В папке web npm install, создать .env.local и скопировать в него содержимое .env.example командой Copy-Item .env.example .env.local на Windows и cp .env.example .env.local на macOS и Linux, потом открыть созданный файл и заменить токен на настоящий, запустить npm run dev
Открыть http://localhost:3000

4. Внешний сервис

https://mocks.academy.sharapov.biz/open-meteo - даёт прогноз погоды: температуру и осадки

5. Модель

qwen3:4b - бесплатная, локальная, вызывает инструменты

6. Перемнные

Сервер: MCP_TOKEN, WEATHER_BASE_URL, BASE_LATTITUDE, BASE_LONGTITUDE, DB_PATH
Веб: MCP_URL, MCP_TOKEN, LLM_PROVIDER, LLM_MODEL