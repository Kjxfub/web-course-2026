# Server (Express + SQLite)
```
npm install
npm start      # http://localhost:3001
```
База `database.sqlite` создаётся автоматически при первом запуске (+ 4 стартовые категории).

Проверка через curl (вставьте свои логи/скриншоты ниже):
```
curl http://localhost:3001/categories
curl -X POST localhost:3001/transactions -H "Content-Type: application/json" -d "{\"amount\":150,\"category_id\":1,\"date\":\"2026-12-07\",\"comment\":\"обед\"}"
curl "localhost:3001/transactions?type=expense&from=2026-12-01"
curl -X PUT localhost:3001/transactions/1 -H "Content-Type: application/json" -d "{\"amount\":200,\"category_id\":1,\"date\":\"2026-12-07\"}"
curl -X DELETE localhost:3001/transactions/999   # 404
```
